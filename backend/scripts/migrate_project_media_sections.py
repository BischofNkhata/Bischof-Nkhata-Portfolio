"""Add section column to project_media for section-based case-study images.

Run from backend/:
    python scripts/migrate_project_media_sections.py
"""

from __future__ import annotations

import asyncio
from pathlib import Path
import sys

from sqlalchemy import text

BACKEND_ROOT = Path(__file__).resolve().parents[1]
if str(BACKEND_ROOT) not in sys.path:
    sys.path.insert(0, str(BACKEND_ROOT))

from app.db.session import engine


async def run_migration() -> None:
    if engine is None:
        raise RuntimeError("DATABASE_URL is not set. Cannot run migration.")

    async with engine.begin() as conn:
        await conn.execute(
            text(
                """
                ALTER TABLE project_media
                ADD COLUMN IF NOT EXISTS section VARCHAR(32) NOT NULL DEFAULT 'gallery'
                """
            )
        )

    print("Migration completed: project_media.section is ready.")


if __name__ == "__main__":
    asyncio.run(run_migration())

