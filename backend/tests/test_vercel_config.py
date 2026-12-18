"""Tests for Neon/Vercel DATABASE_URL normalization and serverless email execution."""

import uuid

from httpx import AsyncClient
import pytest
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession, async_sessionmaker

from app.core.config import Settings, normalize_async_database_url
from app.models.enquiry import EmailStatus, Enquiry
from tests.conftest import SpySmtpTransport


def test_neon_database_url_normalization_strips_incompatible_args() -> None:
    neon_url = (
        "postgresql://neondb_owner:secret@ep-cool-river-1234-pooler.ap-southeast-1.aws.neon.tech/"
        "neondb?sslmode=require&channel_binding=require"
    )
    normalized, requires_ssl = normalize_async_database_url(neon_url)
    assert normalized == (
        "postgresql+asyncpg://neondb_owner:secret@ep-cool-river-1234-pooler.ap-southeast-1.aws.neon.tech/neondb"
    )
    assert requires_ssl is True

    legacy_postgres = "postgres://user:pass@db.example.com:5432/appdb"
    norm2, ssl2 = normalize_async_database_url(legacy_postgres)
    assert norm2 == "postgresql+asyncpg://user:pass@db.example.com:5432/appdb"
    assert ssl2 is False


def test_effective_cors_origins_includes_vercel_urls(monkeypatch: pytest.MonkeyPatch) -> None:
    monkeypatch.setenv("VERCEL_URL", "apna-designer-preview.vercel.app")
    monkeypatch.setenv("VERCEL_PROJECT_PRODUCTION_URL", "apnadesigner.in")
    cfg = Settings(CORS_ORIGINS=["http://localhost:4200"])
    assert "https://apna-designer-preview.vercel.app" in cfg.effective_cors_origins
    assert "https://apnadesigner.in" in cfg.effective_cors_origins


@pytest.mark.asyncio
async def test_vercel_serverless_mode_runs_email_inline_and_preserves_failed_record(
    monkeypatch: pytest.MonkeyPatch,
    client: AsyncClient,
    smtp_spy: SpySmtpTransport,
    db_session_factory: async_sessionmaker[AsyncSession],
) -> None:
    monkeypatch.setenv("VERCEL", "1")
    smtp_spy.fail_all = True

    response = await client.post(
        "/api/v1/enquiries",
        json={
            "name": "Vikram Sethi",
            "email": "vikram@example.com",
            "phone": "9820199887",
            "service": "Modular Kitchen",
            "budget": "₹12L – ₹25 Lakhs",
            "message": "Need a parallel modular kitchen installation in Bandra.",
        },
    )

    assert response.status_code == 201
    data = response.json()
    assert data["email_status"] == EmailStatus.FAILED

    async with db_session_factory() as db:
        row = (await db.execute(select(Enquiry).where(Enquiry.id == uuid.UUID(data["id"])))).scalar_one()
        assert row.name == "Vikram Sethi"
        assert row.email_status == EmailStatus.FAILED
