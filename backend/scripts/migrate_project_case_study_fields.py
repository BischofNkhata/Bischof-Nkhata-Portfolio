"""Add nullable case-study text columns to projects.

Run from backend/:
    python scripts/migrate_project_case_study_fields.py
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


_COLUMNS = [
    "hero_outcome",
    "quick_snapshot",
    "overview",
    "goals",
    "planning",
    "solution_design",
    "implementation",
    "challenges",
    "results",
    "reflection",
    "cta",
]


async def run_migration() -> None:
    if engine is None:
        raise RuntimeError("DATABASE_URL is not set. Cannot run migration.")

    async with engine.begin() as conn:
        for column in _COLUMNS:
            await conn.execute(text(f"ALTER TABLE projects ADD COLUMN IF NOT EXISTS {column} TEXT"))

    print("Migration completed: project case-study columns are ready.")


if __name__ == "__main__":
    asyncio.run(run_migration())

