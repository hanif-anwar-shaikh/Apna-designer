"""Business logic for persisting contact enquiries and WhatsApp chatbot leads."""

from urllib.parse import quote

from sqlalchemy.ext.asyncio import AsyncSession

from app.core.config import Settings
from app.models.enquiry import EmailStatus, Enquiry, EnquirySource
from app.schemas.enquiry import EnquiryCreate, WhatsAppLeadCreate


def build_whatsapp_summary(payload: WhatsAppLeadCreate, settings: Settings) -> tuple[str, str]:
    """Build human-readable summary text and encoded wa.me URL for a chatbot lead."""
    lines = [
        f"Hello {settings.BUSINESS_NAME}! I'd like to book an interior design consultation in {settings.BUSINESS_CITY}.",
        "",
        f"Name: {payload.name}",
        f"Phone: {payload.phone}",
        f"Service Needed: {payload.service}",
        f"Property Type: {payload.property_type}",
        f"Budget: {payload.budget}",
    ]
    if payload.message:
        lines.append(f"Notes: {payload.message}")
    summary = "\n".join(lines)
    wa_url = f"https://wa.me/{settings.whatsapp_digits}?text={quote(summary)}"
    return summary, wa_url


async def create_contact_enquiry(
    db: AsyncSession,
    payload: EnquiryCreate,
    *,
    ip_address: str | None,
    user_agent: str | None,
) -> Enquiry:
    """Persist a contact form enquiry before any background email dispatch."""
    enquiry = Enquiry(
        source=EnquirySource.CONTACT_FORM,
        name=payload.name,
        email=str(payload.email),
        phone=payload.phone,
        service=payload.service,
        property_type=None,
        budget=payload.budget,
        message=payload.message,
        email_status=EmailStatus.PENDING,
        ip_address=ip_address,
        user_agent=user_agent[:255] if user_agent else None,
    )
    db.add(enquiry)
    await db.commit()
    await db.refresh(enquiry)
    return enquiry


async def create_whatsapp_lead(
    db: AsyncSession,
    payload: WhatsAppLeadCreate,
    settings: Settings,
    *,
    ip_address: str | None,
    user_agent: str | None,
) -> tuple[Enquiry, str]:
    """Persist a guided WhatsApp chatbot lead and generate its prefilled wa.me URL."""
    summary, wa_url = build_whatsapp_summary(payload, settings)
    initial_email_status = (
        EmailStatus.PENDING
        if settings.NOTIFY_ADMIN_ON_WHATSAPP_LEAD
        else EmailStatus.NOT_APPLICABLE
    )
    enquiry = Enquiry(
        source=EnquirySource.WHATSAPP_CHATBOT,
        name=payload.name,
        email=str(payload.email) if payload.email else None,
        phone=payload.phone,
        service=payload.service,
        property_type=payload.property_type,
        budget=payload.budget,
        message=payload.message,
        whatsapp_summary=summary,
        email_status=initial_email_status,
        ip_address=ip_address,
        user_agent=user_agent[:255] if user_agent else None,
    )
    db.add(enquiry)
    await db.commit()
    await db.refresh(enquiry)
    return enquiry, wa_url
