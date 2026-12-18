"""Public enquiry and WhatsApp chatbot lead endpoints."""

from fastapi import APIRouter, BackgroundTasks, Depends, HTTPException, Request, Response, status
from sqlalchemy.ext.asyncio import AsyncSession, async_sessionmaker

from app.core.config import Settings, get_settings
from app.core.rate_limit import get_client_ip, limiter
from app.db.session import async_session_factory, get_db_session
from app.models.enquiry import EmailStatus
from app.schemas.enquiry import (
    EnquiryCreate,
    EnquiryCreatedResponse,
    WhatsAppLeadCreate,
    WhatsAppLeadResponse,
)
from app.services.email_service import (
    SmtpTransportFn,
    default_smtp_send,
    dispatch_enquiry_emails,
)
from app.services.enquiry_service import create_contact_enquiry, create_whatsapp_lead

router = APIRouter(tags=["enquiries"])
_settings = get_settings()


def get_bg_session_factory() -> async_sessionmaker[AsyncSession]:
    """Provide session factory for background email tasks."""
    return async_session_factory


def get_smtp_transport() -> SmtpTransportFn:
    """Provide SMTP sender callable (overridable in tests)."""
    return default_smtp_send


def _reject_if_honeypot_filled(website: str | None) -> None:
    if website and website.strip():
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_CONTENT,
            detail="Unable to process submission.",
        )


@router.post(
    "/enquiries",
    response_model=EnquiryCreatedResponse,
    status_code=status.HTTP_201_CREATED,
)
@limiter.limit(_settings.RATE_LIMIT_ENQUIRY)
async def submit_contact_enquiry(
    request: Request,
    response: Response,
    payload: EnquiryCreate,
    background_tasks: BackgroundTasks,
    db: AsyncSession = Depends(get_db_session),
    settings: Settings = Depends(get_settings),
    session_factory: async_sessionmaker[AsyncSession] = Depends(get_bg_session_factory),
    smtp_transport: SmtpTransportFn = Depends(get_smtp_transport),
) -> EnquiryCreatedResponse:
    """Save contact enquiry to PostgreSQL first, then email admin & visitor in background."""
    _reject_if_honeypot_filled(payload.website)

    enquiry = await create_contact_enquiry(
        db=db,
        payload=payload,
        ip_address=get_client_ip(request),
        user_agent=request.headers.get("user-agent"),
    )

    dispatched_status = await dispatch_enquiry_emails(
        enquiry_id=enquiry.id,
        background_tasks=background_tasks,
        session_factory=session_factory,
        settings=settings,
        transport=smtp_transport,
    )

    return EnquiryCreatedResponse(
        id=enquiry.id,
        source=enquiry.source,
        email_status=dispatched_status,
        message="Thank you! Your enquiry has been saved and our Mumbai studio will contact you shortly.",
        created_at=enquiry.created_at,
    )


@router.post(
    "/leads/whatsapp",
    response_model=WhatsAppLeadResponse,
    status_code=status.HTTP_201_CREATED,
)
@limiter.limit(_settings.RATE_LIMIT_WHATSAPP)
async def submit_whatsapp_lead(
    request: Request,
    response: Response,
    payload: WhatsAppLeadCreate,
    background_tasks: BackgroundTasks,
    db: AsyncSession = Depends(get_db_session),
    settings: Settings = Depends(get_settings),
    session_factory: async_sessionmaker[AsyncSession] = Depends(get_bg_session_factory),
    smtp_transport: SmtpTransportFn = Depends(get_smtp_transport),
) -> WhatsAppLeadResponse:
    """Save guided WhatsApp chatbot lead and return prefilled wa.me link."""
    _reject_if_honeypot_filled(payload.website)

    enquiry, wa_url = await create_whatsapp_lead(
        db=db,
        payload=payload,
        settings=settings,
        ip_address=get_client_ip(request),
        user_agent=request.headers.get("user-agent"),
    )

    dispatched_status: EmailStatus = EmailStatus(enquiry.email_status)
    if settings.NOTIFY_ADMIN_ON_WHATSAPP_LEAD:
        dispatched_status = await dispatch_enquiry_emails(
            enquiry_id=enquiry.id,
            background_tasks=background_tasks,
            session_factory=session_factory,
            settings=settings,
            transport=smtp_transport,
        )

    return WhatsAppLeadResponse(
        id=enquiry.id,
        source=enquiry.source,
        email_status=dispatched_status,
        whatsapp_summary=enquiry.whatsapp_summary or "",
        wa_url=wa_url,
        created_at=enquiry.created_at,
    )
