"""Import smoke test for model/schema packages.

Run from the backend directory:
    python scripts/validate_models.py
"""

from pathlib import Path
import sys

BACKEND_ROOT = Path(__file__).resolve().parents[1]
if str(BACKEND_ROOT) not in sys.path:
    sys.path.insert(0, str(BACKEND_ROOT))

from app.models import Base

# Import all model modules so SQLAlchemy metadata is fully populated.
import app.models.admin  # noqa: F401
import app.models.blog  # noqa: F401
import app.models.contact  # noqa: F401
import app.models.lab  # noqa: F401
import app.models.project  # noqa: F401

# Import schema modules to verify there are no typing/import issues.
import app.schemas.auth  # noqa: F401
import app.schemas.blog  # noqa: F401
import app.schemas.contact  # noqa: F401
import app.schemas.lab  # noqa: F401
import app.schemas.project  # noqa: F401


if __name__ == "__main__":
    table_names = sorted(Base.metadata.tables.keys())
    print("Model/schema import check passed.")
    print(f"Registered tables ({len(table_names)}):")
    for name in table_names:
        print(f"- {name}")
