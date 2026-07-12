"""Database bootstrap helpers.

Usage from backend/:
    python -m app.db.init_db
    python -m app.db.init_db --seed-admin --admin-username admin
    python -m app.db.init_db --seed-admin --admin-username admin --admin-password 'YourPassword'
"""

from __future__ import annotations

import argparse
import asyncio
import getpass

from sqlalchemy import inspect, select, text

from ..core.security import hash_password
from ..models import Admin, Base
from .session import AsyncSessionLocal, engine


async def create_tables() -> None:
    if engine is None:
        raise RuntimeError("DATABASE_URL is not set. Cannot create tables.")

    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)
        await ensure_lab_columns(conn)


async def ensure_lab_columns(conn) -> None:
    dialect = conn.dialect.name

    def _get_lab_column_names(sync_conn) -> set[str]:
        table_names = inspect(sync_conn).get_table_names()
        if "labs" not in table_names:
            return set()

        return {column["name"] for column in inspect(sync_conn).get_columns("labs")}

    def _get_lab_step_column_names(sync_conn) -> set[str]:
        table_names = inspect(sync_conn).get_table_names()
        if "lab_steps" not in table_names:
            return set()

        return {column["name"] for column in inspect(sync_conn).get_columns("lab_steps")}

    lab_columns = await conn.run_sync(_get_lab_column_names)
    lab_step_columns = await conn.run_sync(_get_lab_step_column_names)

    # Ensure Lab table columns
    if lab_columns:
        for col in ["results", "discussion", "conclusion", "pdf_url"]:
            if col not in lab_columns:
                if dialect == "postgresql":
                    await conn.execute(text(f'ALTER TABLE labs ADD COLUMN IF NOT EXISTS {col} TEXT'))
                else:
                    await conn.execute(text(f'ALTER TABLE labs ADD COLUMN {col} TEXT'))

    # Ensure LabStep table columns
    if lab_step_columns:
        for col in ["command_used", "explanation"]:
            if col not in lab_step_columns:
                if dialect == "postgresql":
                    await conn.execute(text(f'ALTER TABLE lab_steps ADD COLUMN IF NOT EXISTS {col} TEXT'))
                else:
                    await conn.execute(text(f'ALTER TABLE lab_steps ADD COLUMN {col} TEXT'))


async def list_tables() -> list[str]:
    if engine is None:
        raise RuntimeError("DATABASE_URL is not set. Cannot inspect tables.")

    async with engine.connect() as conn:
        return await conn.run_sync(lambda sync_conn: sorted(inspect(sync_conn).get_table_names()))


async def seed_admin(username: str, password: str) -> bool:
    if AsyncSessionLocal is None:
        raise RuntimeError("DATABASE_URL is not set. Cannot seed admin.")

    async with AsyncSessionLocal() as session:
        existing = await session.execute(select(Admin).where(Admin.username == username))
        if existing.scalar_one_or_none() is not None:
            return False

        session.add(Admin(username=username, hashed_password=hash_password(password)))
        await session.commit()
        return True


async def _run(seed: bool, admin_username: str, admin_password: str | None) -> None:
    await create_tables()
    tables = await list_tables()
    print("Database initialized.")
    print("Tables:")
    for table in tables:
        print(f"- {table}")

    if not seed:
        return

    password = admin_password or getpass.getpass(f"Enter password for admin '{admin_username}': ").strip()
    if not password:
        raise RuntimeError("Admin password cannot be empty.")

    created = await seed_admin(admin_username, password)
    if created:
        print(f"Admin '{admin_username}' created.")
    else:
        print(f"Admin '{admin_username}' already exists. No changes made.")


def _parse_args() -> argparse.Namespace:
    parser = argparse.ArgumentParser(description="Initialize database tables and optionally seed admin.")
    parser.add_argument("--seed-admin", action="store_true", help="Create admin user if it does not already exist")
    parser.add_argument("--admin-username", default="admin", help="Admin username for --seed-admin (default: admin)")
    parser.add_argument("--admin-password", default=None, help="Admin password for --seed-admin (optional; otherwise prompted)")
    return parser.parse_args()


def main() -> None:
    args = _parse_args()
    asyncio.run(_run(seed=args.seed_admin, admin_username=args.admin_username, admin_password=args.admin_password))


if __name__ == "__main__":
    main()
