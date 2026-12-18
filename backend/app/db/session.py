"""Async SQLAlchemy engine and session management."""

from collections.abc import AsyncGenerator

from sqlalchemy.ext.asyncio import (
    AsyncEngine,
    AsyncSession,
    async_sessionmaker,
    create_async_engine,
)
from sqlalchemy.pool import NullPool

from app.core.config import get_settings

_settings = get_settings()
_db_url = _settings.database_url_asyncpg
_is_sqlite = _db_url.startswith("sqlite")

_engine_kwargs: dict[str, object] = {"echo": _settings.DEBUG}
if not _is_sqlite:
    if _settings.database_requires_ssl:
        _engine_kwargs["connect_args"] = {"ssl": "require"}
    if _settings.is_serverless:
        _engine_kwargs["poolclass"] = NullPool
    else:
        _engine_kwargs.update({"pool_pre_ping": True, "pool_size": 10, "max_overflow": 20})

engine: AsyncEngine = create_async_engine(_db_url, **_engine_kwargs)

async_session_factory: async_sessionmaker[AsyncSession] = async_sessionmaker(
    bind=engine,
    class_=AsyncSession,
    expire_on_commit=False,
    autoflush=False,
)


async def get_db_session() -> AsyncGenerator[AsyncSession, None]:
    """Yield an async database session for FastAPI request dependencies."""
    async with async_session_factory() as session:
        yield session
