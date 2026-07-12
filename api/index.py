"""
Vercel Python Serverless entry point.

Vercel looks for `api/index.py` at the repo root and invokes it as a
serverless function for any request matching /api/*.

All FastAPI routes already carry the /api prefix, so we simply wrap the
existing ASGI app with Mangum (AWS Lambda / Vercel adapter).

Environment variables must be set in the Vercel project dashboard:
  DATABASE_URL, SECRET_KEY, ALLOWED_ORIGINS, SMTP_*, SUPABASE_*
"""

import os
import sys

# Make the backend package importable: api/index.py → ../backend
_HERE = os.path.dirname(os.path.abspath(__file__))
_BACKEND = os.path.join(_HERE, "..", "backend")
if _BACKEND not in sys.path:
    sys.path.insert(0, _BACKEND)

# Vercel sets VERCEL=1 automatically; main.py uses this to skip local-fs mounts
os.environ.setdefault("VERCEL", "1")

from mangum import Mangum  # noqa: E402
from app.main import app   # noqa: E402

# Vercel invokes the module-level `handler` symbol.
# api_gateway_base_path="" preserves the full path (including /api/...)
# so FastAPI's routers — which are all mounted at /api/... — match correctly.
handler = Mangum(app, lifespan="off", api_gateway_base_path="")
