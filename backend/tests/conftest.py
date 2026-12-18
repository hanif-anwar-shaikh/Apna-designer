"""Pytest fixtures providing isolated async SQLite DB and mocked SMTP transport."""

from collections.abc import AsyncGenerator
from email.message import EmailMessage

import pytest
import pytest_asyncio
from httpx import ASGITransport, AsyncClient
from sqlalchemy.ext.asyncio import AsyncSession, async_sessionmaker, create_async_engine

from app.api.v1.routes.enquiries import get_bg_session_factory, get_smtp_transport
from app.core.config import Settings, get_settings
from app.core.rate_limit import limiter
from app.db.base import Base
from app.db.session import get_db_session
from app.main import create_app


class SpySmtpTransport:
    """Configurable async SMTP spy for testing success, failure, and retries."""

    def __init__(self) -> None:
        self.sent_messages: list[EmailMessage] = []
        self.fail_recipients: set[str] = set()
        self.fail_all: bool = False

    async def __call__(self, message: EmailMessage, _settings: Settings) -> None:
        if self.fail_all:
            raise ConnectionError("Simulated SMTP server outage")
        to_addr = str(message["To"])
        if to_addr in self.fail_recipients:
            raise ConnectionError(f"Simulated bounce for {to_addr}")
        self.sent_messages.append(message)


@pytest.fixture
def test_settings() -> Settings:
    """Deterministic test configuration."""
    return Settings(
        APP_ENV="test",
        DATABASE_URL="sqlite+aiosqlite:///:memory:",
        ADMIN_API_KEY="test-super-secret-admin-key-987654",
        CORS_ORIGINS=["http://localhost:4200"],
        SMTP_ENABLED=True,
        SMTP_HOST="localhost",
        SMTP_PORT=1025,
        ADMIN_NOTIFICATION_EMAIL="apnadesigner247@gmail.com",
        WHATSAPP_NUMBER="918652871374",
        RATELIMIT_ENABLED=False,
    )


@pytest.fixture
def smtp_spy() -> SpySmtpTransport:
    """Fresh SMTP spy per test."""
    return SpySmtpTransport()


@pytest_asyncio.fixture
async def db_session_factory(tmp_path) -> AsyncGenerator[async_sessionmaker[AsyncSession], None]:
    """Create isolated per-test SQLite schema and async session factory."""
    db_path = tmp_path / "test_apna_designer.db"
    engine = create_async_engine(f"sqlite+aiosqlite:///{db_path}", echo=False)
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)

    factory = async_sessionmaker(bind=engine, class_=AsyncSession, expire_on_commit=False)
    yield factory
    await engine.dispose()


@pytest_asyncio.fixture
async def client(
    test_settings: Settings,
    smtp_spy: SpySmtpTransport,
    db_session_factory: async_sessionmaker[AsyncSession],
) -> AsyncGenerator[AsyncClient, None]:
    """Configured httpx AsyncClient wired to isolated test DB & SMTP spy."""
    limiter.enabled = False
    limiter.reset()

    app = create_app()

    async def override_db_session() -> AsyncGenerator[AsyncSession, None]:
        async with db_session_factory() as session:
            yield session

    app.dependency_overrides[get_settings] = lambda: test_settings
    app.dependency_overrides[get_db_session] = override_db_session
    app.dependency_overrides[get_bg_session_factory] = lambda: db_session_factory
    app.dependency_overrides[get_smtp_transport] = lambda: smtp_spy

    async with AsyncClient(transport=ASGITransport(app=app), base_url="http://testserver") as ac:
        yield ac

    app.dependency_overrides.clear()
    limiter.enabled = False
    limiter.reset()
