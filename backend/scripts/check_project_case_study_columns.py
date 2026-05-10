"""Check whether projects table has all case-study columns.

Run from backend/:
    python scripts/check_project_case_study_columns.py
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

EXPECTED = {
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
}


async def main() -> None:
    if engine is None:
        raise RuntimeError("DATABASE_URL is not set.")

    async with engine.connect() as conn:
        result = await conn.execute(text("""
            SELECT column_name
            FROM information_schema.columns
            WHERE table_name = 'projects'
        """))
        existing = {row[0] for row in result}

    missing = sorted(EXPECTED - existing)
    if missing:
        print("Missing columns:")
        for name in missing:
            print(f"- {name}")
    else:
        print("All case-study columns are present.")


if __name__ == "__main__":
    asyncio.run(main())

