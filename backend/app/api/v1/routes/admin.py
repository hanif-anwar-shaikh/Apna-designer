"""Protected studio admin endpoints for listing enquiries and retrying failed emails."""

import uuid

from fastapi import APIRouter, BackgroundTasks, Depends, HTTPException, Query, Request, Response, status
from sqlalchemy import func, or_, select
from sqlalchemy.ext.asyncio import AsyncSession, async_sessionmaker

from app.api.v1.routes.enquiries import get_bg_session_factory, get_smtp_transport
from app.core.config import Settings, get_settings
from app.core.rate_limit import limiter
from app.core.security import require_admin_key
from app.db.session import get_db_session
from app.models.enquiry import EmailStatus, Enquiry, EnquirySource, EnquiryWorkflowStatus
from app.schemas.enquiry import (
    EnquiryAdminDetail,
    EnquiryAdminListResponse,
    EnquiryAdminSummary,
    EnquiryStatusUpdate,
    RetryEmailResponse,
)
from app.services.email_service import SmtpTransportFn, dispatch_enquiry_emails

router = APIRouter(
    prefix="/admin",
    tags=["admin"],
    dependencies=[Depends(require_admin_key)],
)
_settings = get_settings()


async def _get_enquiry_or_404(db: AsyncSession, enquiry_id: uuid.UUID) -> Enquiry:
    result = await db.execute(select(Enquiry).where(Enquiry.id == enquiry_id))
    enquiry = result.scalar_one_or_none()
    if enquiry is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Enquiry not found.",
        )
    return enquiry


@router.get("/enquiries", response_model=EnquiryAdminListResponse)
@limiter.limit(_settings.RATE_LIMIT_ADMIN)
async def list_enquiries(
    request: Request,
    response: Response,
    limit: int = Query(default=20, ge=1, le=100),
    offset: int = Query(default=0, ge=0),
    source: EnquirySource | None = Query(default=None),
    email_status: EmailStatus | None = Query(default=None),
    status_filter: EnquiryWorkflowStatus | None = Query(default=None, alias="status"),
    q: str | None = Query(default=None, min_length=1, max_length=100),
    db: AsyncSession = Depends(get_db_session),
) -> EnquiryAdminListResponse:
    """List enquiries with pagination, status filters, and text search."""
    filters = []
    if source is not None:
        filters.append(Enquiry.source == source.value)
    if email_status is not None:
        filters.append(Enquiry.email_status == email_status.value)
    if status_filter is not None:
        filters.append(Enquiry.status == status_filter.value)
    if q:
        pattern = f"%{q.strip()}%"
        filters.append(
            or_(
                Enquiry.name.ilike(pattern),
                Enquiry.email.ilike(pattern),
                Enquiry.phone.ilike(pattern),
                Enquiry.service.ilike(pattern),
            )
        )

    total_stmt = select(func.count(Enquiry.id)).where(*filters)
    total = int((await db.execute(total_stmt)).scalar_one())

    items_stmt = (
        select(Enquiry)
        .where(*filters)
        .order_by(Enquiry.created_at.desc())
        .offset(offset)
        .limit(limit)
    )
    rows = (await db.execute(items_stmt)).scalars().all()

    return EnquiryAdminListResponse(
        items=[EnquiryAdminSummary.model_validate(row) for row in rows],
        total=total,
        limit=limit,
        offset=offset,
    )


@router.get("/enquiries/{enquiry_id}", response_model=EnquiryAdminDetail)
@limiter.limit(_settings.RATE_LIMIT_ADMIN)
async def get_enquiry_detail(
    request: Request,
    response: Response,
    enquiry_id: uuid.UUID,
    db: AsyncSession = Depends(get_db_session),
) -> EnquiryAdminDetail:
    """Get a single enquiry with its complete email delivery attempt log."""
    enquiry = await _get_enquiry_or_404(db, enquiry_id)
    return EnquiryAdminDetail.model_validate(enquiry)


@router.patch("/enquiries/{enquiry_id}", response_model=EnquiryAdminSummary)
@limiter.limit(_settings.RATE_LIMIT_ADMIN)
async def update_enquiry_status(
    request: Request,
    response: Response,
    enquiry_id: uuid.UUID,
    payload: EnquiryStatusUpdate,
    db: AsyncSession = Depends(get_db_session),
) -> EnquiryAdminSummary:
    """Update workflow follow-up status for an enquiry."""
    enquiry = await _get_enquiry_or_404(db, enquiry_id)
    enquiry.status = payload.status.value
    await db.commit()
    await db.refresh(enquiry)
    return EnquiryAdminSummary.model_validate(enquiry)


@router.post("/enquiries/{enquiry_id}/retry-email", response_model=RetryEmailResponse)
@limiter.limit("10/minute")
async def retry_enquiry_email(
    request: Request,
    response: Response,
    enquiry_id: uuid.UUID,
    background_tasks: BackgroundTasks,
    db: AsyncSession = Depends(get_db_session),
    settings: Settings = Depends(get_settings),
    session_factory: async_sessionmaker[AsyncSession] = Depends(get_bg_session_factory),
    smtp_transport: SmtpTransportFn = Depends(get_smtp_transport),
) -> RetryEmailResponse:
    """Retry any unsent/failed admin or visitor emails for an enquiry."""
    enquiry = await _get_enquiry_or_404(db, enquiry_id)

    if enquiry.email_status == EmailStatus.SENT:
        return RetryEmailResponse(
            id=enquiry.id,
            email_status=EmailStatus.SENT,
            message="All required emails for this enquiry have already been delivered.",
        )

    if enquiry.email_status == EmailStatus.NOT_APPLICABLE:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Email notification is disabled/not applicable for this lead.",
        )

    enquiry.email_status = EmailStatus.PENDING
    await db.commit()

    dispatched_status = await dispatch_enquiry_emails(
        enquiry_id=enquiry.id,
        background_tasks=background_tasks,
        session_factory=session_factory,
        settings=settings,
        transport=smtp_transport,
    )

    msg = (
        "Email delivery retry completed."
        if settings.is_serverless
        else "Email delivery retry scheduled in background."
    )

    return RetryEmailResponse(
        id=enquiry.id,
        email_status=dispatched_status,
        message=msg,
    )
