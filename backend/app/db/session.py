from collections.abc import AsyncGenerator
import ssl

from sqlalchemy.ext.asyncio import AsyncSession, async_sessionmaker, create_async_engine

from app.core.config import settings

if not settings.database_url:
    # Engine creation is intentionally deferred until DATABASE_URL is provided.
    engine = None
    AsyncSessionLocal = None
else:
    # If connecting to a hosted provider (e.g. supabase) ensure SSL is used by asyncpg.
    # asyncpg expects an `ssl` parameter (True or SSLContext) in connect_args.
    connect_args = {}
    if "sslmode" in settings.database_url.lower() or "supabase" in settings.database_url.lower():
        # Create SSL context that doesn't verify certificates (needed for Supabase self-signed cert)
        ssl_context = ssl.create_default_context()
        ssl_context.check_hostname = False
        ssl_context.verify_mode = ssl.CERT_NONE
        connect_args = {"ssl": ssl_context}

    engine = create_async_engine(
        settings.database_url,
        echo=False,
        pool_pre_ping=settings.db_pool_pre_ping,
        pool_recycle=settings.db_pool_recycle_seconds,
        pool_size=settings.db_pool_size,
        max_overflow=settings.db_max_overflow,
        pool_timeout=settings.db_pool_timeout_seconds,
        pool_use_lifo=True,
        connect_args=connect_args if connect_args else None,
    )
    AsyncSessionLocal = async_sessionmaker(engine, expire_on_commit=False)


async def get_db() -> AsyncGenerator[AsyncSession, None]:
    if AsyncSessionLocal is None:
        raise RuntimeError("DATABASE_URL is not set. Configure backend/.env before using the database.")

    async with AsyncSessionLocal() as session:
        yield session

