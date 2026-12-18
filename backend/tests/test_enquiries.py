"""Tests for contact enquiries, WhatsApp leads, sanitization, honeypot, and rate limits."""

import uuid

from httpx import AsyncClient
import pytest
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession, async_sessionmaker

from app.core.rate_limit import limiter
from app.models.enquiry import EmailStatus, Enquiry, EnquirySource
from tests.conftest import SpySmtpTransport


@pytest.mark.asyncio
async def test_create_contact_enquiry_persists_and_sends_both_emails(
    client: AsyncClient,
    smtp_spy: SpySmtpTransport,
    db_session_factory: async_sessionmaker[AsyncSession],
) -> None:
    payload = {
        "name": "  <script>alert(1)</script>Rohan Mehta  ",
        "email": "rohan.mehta@example.com",
        "phone": "98201 12233",
        "service": "Modular Kitchen",
        "budget": "₹12L – ₹25 Lakhs",
        "message": "Looking for a <b>turnkey</b> L-shaped modular kitchen in Bandra West.",
        "website": "",
    }

    response = await client.post("/api/v1/enquiries", json=payload)

    assert response.status_code == 201
    data = response.json()
    assert data["source"] == EnquirySource.CONTACT_FORM
    assert data["email_status"] == EmailStatus.PENDING
    enquiry_id = uuid.UUID(data["id"])

    # BackgroundTasks runs before AsyncClient returns; verify DB & SMTP spy state.
    async with db_session_factory() as db:
        row = (await db.execute(select(Enquiry).where(Enquiry.id == enquiry_id))).scalar_one()
        assert row.name == "Rohan Mehta"
        assert row.phone == "+919820112233"
        assert "<script>" not in (row.message or "")
        assert "<b>" not in (row.message or "")
        assert row.email_status == EmailStatus.SENT
        assert row.admin_email_sent is True
        assert row.visitor_autoreply_sent is True
        assert row.email_attempts == 1
        assert len(row.email_logs) == 2

    recipients = {str(msg["To"]) for msg in smtp_spy.sent_messages}
    assert recipients == {"apnadesigner247@gmail.com", "rohan.mehta@example.com"}


@pytest.mark.asyncio
async def test_contact_enquiry_kept_when_email_fails(
    client: AsyncClient,
    smtp_spy: SpySmtpTransport,
    db_session_factory: async_sessionmaker[AsyncSession],
) -> None:
    smtp_spy.fail_all = True
    payload = {
        "name": "Ananya Shah",
        "email": "ananya@example.com",
        "phone": "+91 9819001122",
        "service": "Residential Full Home",
        "budget": "₹25L – ₹50 Lakhs",
        "message": "Need complete 3BHK interior design and execution in Worli.",
    }

    response = await client.post("/api/v1/enquiries", json=payload)
    assert response.status_code == 201
    enquiry_id = uuid.UUID(response.json()["id"])

    async with db_session_factory() as db:
        row = (await db.execute(select(Enquiry).where(Enquiry.id == enquiry_id))).scalar_one()
        assert row.name == "Ananya Shah"
        assert row.email_status == EmailStatus.FAILED
        assert row.admin_email_sent is False
        assert row.visitor_autoreply_sent is False
        assert "Simulated SMTP server outage" in (row.email_error or "")
        assert len(row.email_logs) == 2
        assert all(log.status == "failed" for log in row.email_logs)


@pytest.mark.asyncio
async def test_honeypot_blocks_spam_without_saving(
    client: AsyncClient,
    smtp_spy: SpySmtpTransport,
    db_session_factory: async_sessionmaker[AsyncSession],
) -> None:
    payload = {
        "name": "Spam Bot",
        "email": "bot@spam.example",
        "phone": "9876543210",
        "service": "Office Interiors",
        "budget": "₹12L – ₹25 Lakhs",
        "message": "Buy cheap backlinks right now on my site!",
        "website": "https://spam-link.example",
    }

    response = await client.post("/api/v1/enquiries", json=payload)
    assert response.status_code == 422

    async with db_session_factory() as db:
        rows = (await db.execute(select(Enquiry))).scalars().all()
        assert rows == []
    assert smtp_spy.sent_messages == []


@pytest.mark.asyncio
async def test_whatsapp_chatbot_lead_saves_and_builds_wa_url(
    client: AsyncClient,
    smtp_spy: SpySmtpTransport,
    db_session_factory: async_sessionmaker[AsyncSession],
) -> None:
    payload = {
        "service": "Bedroom Design",
        "property_type": "3 BHK Apartment",
        "budget": "₹5L – ₹12 Lakhs",
        "name": "Kabir Verma",
        "phone": "9988776655",
        "website": "",
    }

    response = await client.post("/api/v1/leads/whatsapp", json=payload)
    assert response.status_code == 201
    data = response.json()
    assert data["source"] == EnquirySource.WHATSAPP_CHATBOT
    assert data["wa_url"].startswith("https://wa.me/918652871374?text=")
    assert "Kabir Verma" in data["whatsapp_summary"]
    assert "3 BHK Apartment" in data["whatsapp_summary"]

    enquiry_id = uuid.UUID(data["id"])
    async with db_session_factory() as db:
        row = (await db.execute(select(Enquiry).where(Enquiry.id == enquiry_id))).scalar_one()
        assert row.property_type == "3 BHK Apartment"
        assert row.email_status == EmailStatus.SENT
        assert row.admin_email_sent is True
        assert row.visitor_autoreply_sent is False

    assert len(smtp_spy.sent_messages) == 1
    assert smtp_spy.sent_messages[0]["To"] == "apnadesigner247@gmail.com"


@pytest.mark.asyncio
async def test_rate_limit_enforced_when_enabled(client: AsyncClient) -> None:
    limiter.enabled = True
    limiter.reset()

    valid_payload = {
        "name": "Priya Nair",
        "email": "priya@example.com",
        "phone": "9820012345",
        "service": "Living Room Design",
        "budget": "₹5L – ₹12 Lakhs",
        "message": "Interested in bespoke living room paneling and lighting.",
    }

    statuses = []
    for _ in range(6):
        resp = await client.post("/api/v1/enquiries", json=valid_payload)
        statuses.append(resp.status_code)

    assert statuses[:5] == [201, 201, 201, 201, 201]
    assert statuses[5] == 429
