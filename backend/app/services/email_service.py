"""Async SMTP email delivery service with failure tracking and retry support."""

from collections.abc import Awaitable, Callable
from datetime import datetime, timezone
from email.message import EmailMessage
from email.utils import formataddr
import html
import logging
import uuid

import aiosmtplib
from fastapi import BackgroundTasks
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession, async_sessionmaker

from app.core.config import Settings, get_settings
from app.models.enquiry import EmailDeliveryLog, EmailStatus, Enquiry, EnquirySource, RecipientRole

logger = logging.getLogger(__name__)

SmtpTransportFn = Callable[[EmailMessage, Settings], Awaitable[None]]


async def default_smtp_send(message: EmailMessage, settings: Settings) -> None:
    """Send an EmailMessage asynchronously via aiosmtplib."""
    if not settings.SMTP_ENABLED:
        raise RuntimeError("SMTP delivery is disabled (SMTP_ENABLED=false).")
    if not settings.SMTP_HOST.strip():
        raise RuntimeError("SMTP_HOST is not configured.")

    use_starttls = False if settings.SMTP_USE_TLS else settings.SMTP_STARTTLS
    await aiosmtplib.send(
        message,
        hostname=settings.SMTP_HOST,
        port=settings.SMTP_PORT,
        username=settings.SMTP_USERNAME or None,
        password=settings.SMTP_PASSWORD or None,
        use_tls=settings.SMTP_USE_TLS,
        start_tls=use_starttls,
        timeout=settings.SMTP_TIMEOUT_SECONDS,
    )


def _format_from_header(settings: Settings) -> str:
    from_addr = settings.SMTP_FROM_EMAIL or settings.ADMIN_NOTIFICATION_EMAIL
    return formataddr((settings.SMTP_FROM_NAME, from_addr))


def build_admin_notification_email(enquiry: Enquiry, settings: Settings) -> EmailMessage:
    """Construct HTML + plain-text email notifying studio admin of a new lead."""
    source_label = (
        "WhatsApp Chatbot Lead"
        if enquiry.source == EnquirySource.WHATSAPP_CHATBOT
        else "Website Contact Form"
    )
    msg = EmailMessage()
    msg["Subject"] = f"[{settings.BUSINESS_NAME}] New {source_label}: {enquiry.name} ({enquiry.service})"
    msg["From"] = _format_from_header(settings)
    msg["To"] = settings.ADMIN_NOTIFICATION_EMAIL
    if enquiry.email:
        msg["Reply-To"] = enquiry.email

    plain_lines = [
        f"New {source_label} received for {settings.BUSINESS_NAME} ({settings.BUSINESS_CITY})",
        "",
        f"Enquiry ID: {enquiry.id}",
        f"Name: {enquiry.name}",
        f"Phone / WhatsApp: {enquiry.phone}",
        f"Email: {enquiry.email or 'Not provided'}",
        f"Service Needed: {enquiry.service}",
        f"Property Type: {enquiry.property_type or 'Not specified'}",
        f"Budget: {enquiry.budget}",
        f"Message: {enquiry.message or 'No message provided'}",
        f"Submitted At (UTC): {enquiry.created_at.isoformat()}",
    ]
    msg.set_content("\n".join(plain_lines))

    esc = lambda val: html.escape(str(val), quote=True)
    wa_digits = "".join(ch for ch in enquiry.phone if ch.isdigit())
    html_body = f"""<!doctype html>
<html lang="en">
  <body style="margin:0;padding:24px;background:#f4f2ee;font-family:Arial,Helvetica,sans-serif;color:#111827;">
    <div style="max-width:620px;margin:0 auto;background:#ffffff;border:1px solid #e5e2dc;border-radius:12px;overflow:hidden;">
      <div style="background:#0b2c6b;padding:20px 24px;color:#ffffff;">
        <p style="margin:0;font-size:12px;letter-spacing:1.4px;text-transform:uppercase;color:#38bdf8;">{esc(settings.BUSINESS_NAME)} · {esc(settings.BUSINESS_CITY)}</p>
        <h1 style="margin:6px 0 0;font-size:20px;">New {esc(source_label)}</h1>
      </div>
      <div style="padding:24px;">
        <table style="width:100%;border-collapse:collapse;font-size:14px;">
          <tr><td style="padding:8px 0;color:#6b7280;width:150px;">Client Name</td><td style="padding:8px 0;font-weight:600;">{esc(enquiry.name)}</td></tr>
          <tr><td style="padding:8px 0;color:#6b7280;">Phone</td><td style="padding:8px 0;"><a href="tel:{esc(enquiry.phone)}" style="color:#0b2c6b;text-decoration:none;font-weight:600;">{esc(enquiry.phone)}</a> · <a href="https://wa.me/{esc(wa_digits)}" style="color:#0284c7;text-decoration:none;">Open WhatsApp</a></td></tr>
          <tr><td style="padding:8px 0;color:#6b7280;">Email</td><td style="padding:8px 0;">{esc(enquiry.email or 'Not provided')}</td></tr>
          <tr><td style="padding:8px 0;color:#6b7280;">Service</td><td style="padding:8px 0;">{esc(enquiry.service)}</td></tr>
          <tr><td style="padding:8px 0;color:#6b7280;">Property Type</td><td style="padding:8px 0;">{esc(enquiry.property_type or 'Not specified')}</td></tr>
          <tr><td style="padding:8px 0;color:#6b7280;">Budget</td><td style="padding:8px 0;font-weight:600;">{esc(enquiry.budget)}</td></tr>
        </table>
        <div style="margin-top:16px;padding:14px 16px;background:#faf8f5;border-left:3px solid #b88b4a;border-radius:6px;">
          <p style="margin:0 0 6px;font-size:12px;text-transform:uppercase;letter-spacing:0.8px;color:#6b7280;">Project Brief</p>
          <p style="margin:0;white-space:pre-line;line-height:1.5;">{esc(enquiry.message or 'No additional message provided.')}</p>
        </div>
        <p style="margin:18px 0 0;font-size:12px;color:#6b7280;">Enquiry ID: {esc(enquiry.id)}</p>
      </div>
    </div>
  </body>
</html>"""
    msg.add_alternative(html_body, subtype="html")
    return msg


def build_visitor_autoreply_email(enquiry: Enquiry, settings: Settings) -> EmailMessage:
    """Construct HTML + plain-text confirmation auto-reply for the visitor."""
    if not enquiry.email:
        raise ValueError("Cannot build visitor auto-reply without an email address.")

    first_name = enquiry.name.split()[0] if enquiry.name.strip() else "there"
    msg = EmailMessage()
    msg["Subject"] = f"Thank you for contacting {settings.BUSINESS_NAME}, {settings.BUSINESS_CITY}"
    msg["From"] = _format_from_header(settings)
    msg["To"] = enquiry.email
    msg["Reply-To"] = settings.ADMIN_NOTIFICATION_EMAIL

    wa_link = f"https://wa.me/{settings.whatsapp_digits}"
    plain_text = (
        f"Hi {first_name},\n\n"
        f"Thank you for reaching out to {settings.BUSINESS_NAME} ({settings.BUSINESS_CITY}). "
        f"We have received your enquiry for {enquiry.service} (Budget: {enquiry.budget}).\n\n"
        f"A senior designer from our Mumbai studio will review your brief and respond within 24 business hours.\n\n"
        f"For quicker consultation, message us on WhatsApp: {wa_link}\n\n"
        f"Warm regards,\n{settings.BUSINESS_NAME} Studio\n{settings.BUSINESS_CITY}\n{settings.ADMIN_NOTIFICATION_EMAIL}"
    )
    msg.set_content(plain_text)

    esc = lambda val: html.escape(str(val), quote=True)
    html_body = f"""<!doctype html>
<html lang="en">
  <body style="margin:0;padding:24px;background:#faf8f5;font-family:Arial,Helvetica,sans-serif;color:#111827;">
    <div style="max-width:600px;margin:0 auto;background:#ffffff;border:1px solid #e5e2dc;border-radius:12px;overflow:hidden;">
      <div style="background:#0b2c6b;padding:22px 24px;color:#ffffff;">
        <p style="margin:0;font-size:12px;letter-spacing:1.4px;text-transform:uppercase;color:#38bdf8;">{esc(settings.BUSINESS_NAME)} · {esc(settings.BUSINESS_CITY)}</p>
        <h1 style="margin:6px 0 0;font-size:20px;">We've Received Your Design Enquiry</h1>
      </div>
      <div style="padding:24px;line-height:1.6;font-size:14px;">
        <p style="margin-top:0;">Hi {esc(first_name)},</p>
        <p>Thank you for contacting <strong>{esc(settings.BUSINESS_NAME)}</strong>. Our Mumbai interior design team has received your project details and will reach out within 24 business hours to schedule a consultation.</p>
        <div style="margin:18px 0;padding:14px 16px;background:#f2efe9;border-radius:8px;">
          <p style="margin:0 0 6px;"><strong>Service:</strong> {esc(enquiry.service)}</p>
          <p style="margin:0 0 6px;"><strong>Budget:</strong> {esc(enquiry.budget)}</p>
          <p style="margin:0;"><strong>Reference ID:</strong> {esc(enquiry.id)}</p>
        </div>
        <p style="margin-bottom:20px;">Prefer an immediate chat with our design desk?</p>
        <a href="{esc(wa_link)}" style="display:inline-block;padding:12px 20px;background:#0b2c6b;color:#ffffff;text-decoration:none;border-radius:8px;font-weight:600;">Chat on WhatsApp</a>
        <p style="margin:24px 0 0;color:#6b7280;font-size:12px;">{esc(settings.BUSINESS_NAME)} · {esc(settings.BUSINESS_CITY)} · {esc(settings.ADMIN_NOTIFICATION_EMAIL)}</p>
      </div>
    </div>
  </body>
</html>"""
    msg.add_alternative(html_body, subtype="html")
    return msg


async def _attempt_recipient_send(
    db: AsyncSession,
    enquiry: Enquiry,
    role: RecipientRole,
    recipient_email: str,
    message: EmailMessage,
    settings: Settings,
    transport: SmtpTransportFn,
) -> tuple[bool, str | None]:
    """Send a single email and persist an EmailDeliveryLog entry."""
    try:
        await transport(message, settings)
        db.add(
            EmailDeliveryLog(
                enquiry_id=enquiry.id,
                recipient_role=role.value,
                recipient_email=recipient_email,
                status="sent",
                error_message=None,
            )
        )
        return True, None
    except Exception as exc:  # noqa: BLE001 - capture any SMTP/network error safely
        error_text = str(exc).strip() or exc.__class__.__name__
        logger.warning(
            "Email delivery failed for enquiry %s (%s -> %s): %s",
            enquiry.id,
            role.value,
            recipient_email,
            error_text,
        )
        db.add(
            EmailDeliveryLog(
                enquiry_id=enquiry.id,
                recipient_role=role.value,
                recipient_email=recipient_email,
                status="failed",
                error_message=error_text[:1000],
            )
        )
        return False, error_text


async def process_enquiry_emails(
    enquiry_id: uuid.UUID,
    session_factory: async_sessionmaker[AsyncSession],
    settings: Settings | None = None,
    transport: SmtpTransportFn | None = None,
) -> None:
    """Deliver pending admin notification and visitor auto-reply in background."""
    cfg = settings or get_settings()
    smtp_send = transport or default_smtp_send

    async with session_factory() as db:
        result = await db.execute(select(Enquiry).where(Enquiry.id == enquiry_id))
        enquiry = result.scalar_one_or_none()
        if enquiry is None:
            logger.error("Background email skipped: enquiry %s not found.", enquiry_id)
            return

        now = datetime.now(timezone.utc)
        enquiry.email_attempts += 1
        enquiry.last_email_attempt_at = now
        errors: list[str] = []

        if not enquiry.admin_email_sent:
            admin_msg = build_admin_notification_email(enquiry, cfg)
            ok, err = await _attempt_recipient_send(
                db=db,
                enquiry=enquiry,
                role=RecipientRole.ADMIN,
                recipient_email=cfg.ADMIN_NOTIFICATION_EMAIL,
                message=admin_msg,
                settings=cfg,
                transport=smtp_send,
            )
            enquiry.admin_email_sent = ok
            if err:
                errors.append(f"admin: {err}")

        needs_visitor_reply = bool(
            enquiry.email and enquiry.source == EnquirySource.CONTACT_FORM
        )
        if needs_visitor_reply and not enquiry.visitor_autoreply_sent and enquiry.email:
            visitor_msg = build_visitor_autoreply_email(enquiry, cfg)
            ok, err = await _attempt_recipient_send(
                db=db,
                enquiry=enquiry,
                role=RecipientRole.VISITOR,
                recipient_email=enquiry.email,
                message=visitor_msg,
                settings=cfg,
                transport=smtp_send,
            )
            enquiry.visitor_autoreply_sent = ok
            if err:
                errors.append(f"visitor: {err}")

        all_sent = enquiry.admin_email_sent and (
            not needs_visitor_reply or enquiry.visitor_autoreply_sent
        )
        if all_sent:
            enquiry.email_status = EmailStatus.SENT
            enquiry.email_error = None
        else:
            enquiry.email_status = EmailStatus.FAILED
            enquiry.email_error = "; ".join(errors)[:2000] if errors else "Unknown SMTP failure"

        await db.commit()


async def dispatch_enquiry_emails(
    *,
    enquiry_id: uuid.UUID,
    background_tasks: BackgroundTasks,
    session_factory: async_sessionmaker[AsyncSession],
    settings: Settings,
    transport: SmtpTransportFn,
) -> EmailStatus:
    """Queue emails in BackgroundTasks locally/Docker, or await inline on serverless (Vercel)."""
    if not settings.is_serverless:
        background_tasks.add_task(
            process_enquiry_emails,
            enquiry_id,
            session_factory,
            settings,
            transport,
        )
        return EmailStatus.PENDING

    await process_enquiry_emails(
        enquiry_id,
        session_factory,
        settings,
        transport,
    )
    async with session_factory() as db:
        status_row = (
            await db.execute(select(Enquiry.email_status).where(Enquiry.id == enquiry_id))
        ).scalar_one_or_none()
    return EmailStatus(status_row) if status_row else EmailStatus.FAILED
