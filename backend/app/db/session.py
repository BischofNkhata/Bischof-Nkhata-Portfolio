from collections.abc import AsyncGenerator
import re
import ssl

from sqlalchemy.ext.asyncio import AsyncSession, async_sessionmaker, create_async_engine

from app.core.config import settings


def _build_async_url(raw_url: str) -> str:
    """
    Normalise a database URL for SQLAlchemy asyncpg use:
    - postgresql:// or postgres://  →  postgresql+asyncpg://
    - already has +asyncpg          →  left unchanged
    - sqlite                        →  left unchanged
    Also strips query params unsupported by asyncpg (channel_binding).
    """
    url = raw_url
    # Rewrite scheme for asyncpg when not already set
    url = re.sub(r"^postgres(ql)?://", "postgresql+asyncpg://", url)
    # Strip libpq-only params that asyncpg doesn't understand.
    # SSL is handled via the ssl= connect_arg instead.
    for param in ("sslmode", "channel_binding"):
        url = re.sub(rf"[?&]{param}=[^&]*", "", url)
    # Clean up a trailing ? or & left behind
    url = re.sub(r"[?&]$", "", url)
    return url


_raw_url = settings.database_url
_IS_SQLITE = _raw_url.startswith("sqlite")
_async_url = _build_async_url(_raw_url) if _raw_url else ""

if not _raw_url:
    # Engine creation is intentionally deferred until DATABASE_URL is provided.
    engine = None
    AsyncSessionLocal = None
elif _IS_SQLITE:
    # SQLite: use StaticPool so the same in-memory/file connection is reused across
    # threads; pool_size / max_overflow / pool_timeout are not supported.
    from sqlalchemy.pool import StaticPool

    engine = create_async_engine(
        _async_url,
        echo=False,
        connect_args={"check_same_thread": False},
        poolclass=StaticPool,
    )
    AsyncSessionLocal = async_sessionmaker(engine, expire_on_commit=False)
else:
    # PostgreSQL path (Neon, Supabase, or any hosted provider).
    # asyncpg requires ssl= to be passed as a context object, not via sslmode= in
    # the URL, so we always build an SSL context for remote Postgres connections.
    ssl_context = ssl.create_default_context()
    # Neon and Supabase both present valid CA-signed certs; verify them.
    ssl_context.check_hostname = True
    ssl_context.verify_mode = ssl.CERT_REQUIRED

    engine = create_async_engine(
        _async_url,
        echo=False,
        pool_pre_ping=settings.db_pool_pre_ping,
        pool_recycle=settings.db_pool_recycle_seconds,
        pool_size=settings.db_pool_size,
        max_overflow=settings.db_max_overflow,
        pool_timeout=settings.db_pool_timeout_seconds,
        pool_use_lifo=True,
        connect_args={"ssl": ssl_context},
    )
    AsyncSessionLocal = async_sessionmaker(engine, expire_on_commit=False)


async def get_db() -> AsyncGenerator[AsyncSession, None]:
    if AsyncSessionLocal is None:
        raise RuntimeError("DATABASE_URL is not set. Configure backend/.env before using the database.")

    async with AsyncSessionLocal() as session:
        yield session
