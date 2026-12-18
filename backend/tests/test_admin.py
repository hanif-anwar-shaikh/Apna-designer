"""Tests for protected admin enquiry endpoints and failed email retry flow."""

import uuid

from httpx import AsyncClient
import pytest
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession, async_sessionmaker

from app.models.enquiry import EmailStatus, Enquiry
from tests.conftest import SpySmtpTransport


@pytest.mark.asyncio
async def test_admin_endpoints_require_valid_key(client: AsyncClient) -> None:
    missing = await client.get("/api/v1/admin/enquiries")
    assert missing.status_code == 401

    wrong = await client.get(
        "/api/v1/admin/enquiries",
        headers={"X-Admin-Key": "wrong-key"},
    )
    assert wrong.status_code == 401


@pytest.mark.asyncio
async def test_admin_list_detail_status_update_and_retry_failed_email(
    client: AsyncClient,
    smtp_spy: SpySmtpTransport,
    db_session_factory: async_sessionmaker[AsyncSession],
) -> None:
    admin_headers = {"X-Admin-Key": "test-super-secret-admin-key-987654"}

    # Simulate partial SMTP failure: admin email succeeds, visitor auto-reply fails.
    smtp_spy.fail_recipients.add("siddharth@example.com")
    create_resp = await client.post(
        "/api/v1/enquiries",
        json={
            "name": "Siddharth Rao",
            "email": "siddharth@example.com",
            "phone": "9811223344",
            "service": "Residential Full Home",
            "budget": "₹25L – ₹50 Lakhs",
            "message": "Full interior design for a 4BHK sea-facing apartment in Worli.",
        },
    )
    assert create_resp.status_code == 201
    enquiry_id = create_resp.json()["id"]

    # List enquiries with search filter
    list_resp = await client.get(
        "/api/v1/admin/enquiries?email_status=failed&q=Siddharth",
        headers=admin_headers,
    )
    assert list_resp.status_code == 200
    assert list_resp.json()["total"] == 1
    assert list_resp.json()["items"][0]["email_status"] == "failed"
    assert list_resp.json()["items"][0]["admin_email_sent"] is True
    assert list_resp.json()["items"][0]["visitor_autoreply_sent"] is False
    assert "no-store" in list_resp.headers.get("cache-control", "")

    # Update workflow status
    patch_resp = await client.patch(
        f"/api/v1/admin/enquiries/{enquiry_id}",
        json={"status": "contacted"},
        headers=admin_headers,
    )
    assert patch_resp.status_code == 200
    assert patch_resp.json()["status"] == "contacted"

    # Recover SMTP and trigger manual retry; only the failed visitor email should be sent!
    smtp_spy.fail_recipients.clear()
    before_count = len(smtp_spy.sent_messages)

    retry_resp = await client.post(
        f"/api/v1/admin/enquiries/{enquiry_id}/retry-email",
        headers=admin_headers,
    )
    assert retry_resp.status_code == 200
    assert retry_resp.json()["email_status"] == "pending"

    # Verify retry completed and did NOT duplicate admin email
    assert len(smtp_spy.sent_messages) == before_count + 1
    assert smtp_spy.sent_messages[-1]["To"] == "siddharth@example.com"

    detail_resp = await client.get(
        f"/api/v1/admin/enquiries/{enquiry_id}",
        headers=admin_headers,
    )
    assert detail_resp.status_code == 200
    detail = detail_resp.json()
    assert detail["email_status"] == "sent"
    assert detail["admin_email_sent"] is True
    assert detail["visitor_autoreply_sent"] is True
    assert detail["email_attempts"] == 2
    assert len(detail["email_logs"]) == 3

    async with db_session_factory() as db:
        row = (
            await db.execute(select(Enquiry).where(Enquiry.id == uuid.UUID(enquiry_id)))
        ).scalar_one()
        assert row.email_status == EmailStatus.SENT
