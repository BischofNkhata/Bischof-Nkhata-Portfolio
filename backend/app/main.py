from collections.abc import AsyncIterator
from contextlib import asynccontextmanager
from typing import Any, cast

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from slowapi import Limiter
from slowapi.util import get_remote_address

from .api.auth import router as auth_router
from .api.contact import router as contact_router
from .api.labs import router as labs_router
from .api.projects import router as projects_router
from .api.stats import router as stats_router
from .api.uploads import router as uploads_router
from .core.config import settings
from .db.init_db import create_tables


# Rate limiter
limiter = Limiter(key_func=get_remote_address)


@asynccontextmanager
async def lifespan(_: FastAPI) -> AsyncIterator[None]:
    await create_tables()
    yield

app = FastAPI(title="Bischof Nkhata Portfolio API", version="1.0.0", lifespan=lifespan)

# Add rate limiter
app.state.limiter = limiter

# Add security headers middleware
@app.middleware("http")
async def add_security_headers(request, call_next):
    """Add security headers to all responses"""
    response = await call_next(request)
    response.headers["X-Content-Type-Options"] = "nosniff"
    response.headers["X-Frame-Options"] = "DENY"
    response.headers["X-XSS-Protection"] = "1; mode=block"
    response.headers["Strict-Transport-Security"] = "max-age=31536000; includeSubDomains"
    response.headers["Content-Security-Policy"] = "default-src 'self'"
    return response

app.add_middleware(
    cast(Any, CORSMiddleware),
    allow_origins=settings.allowed_origins,
    allow_credentials=True,
    allow_methods=["GET", "POST", "PUT", "DELETE"],  # Explicit instead of "*"
    allow_headers=["Content-Type", "Authorization"],  # Explicit instead of "*"
    max_age=3600,
)

app.include_router(auth_router)
app.include_router(projects_router)
app.include_router(labs_router)
app.include_router(contact_router)
app.include_router(stats_router)
app.include_router(uploads_router)
@app.get("/")
async def root() -> dict[str, str]:
    return {"status": "ok", "message": "Backend is ready for route wiring."}
