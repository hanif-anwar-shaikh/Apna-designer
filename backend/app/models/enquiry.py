"""SQLAlchemy ORM models for enquiries and email delivery logs."""

from datetime import datetime, timezone
from enum import StrEnum
import uuid

from sqlalchemy import Boolean, DateTime, ForeignKey, Index, Integer, String, Text, Uuid, func
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.db.base import Base


class EnquirySource(StrEnum):
    """Origin channel of an inbound lead or enquiry."""

    CONTACT_FORM = "contact_form"
    WHATSAPP_CHATBOT = "whatsapp_chatbot"


class EmailStatus(StrEnum):
    """Delivery state for enquiry notifications and auto-replies."""

    PENDING = "pending"
    SENT = "sent"
    FAILED = "failed"
    NOT_APPLICABLE = "not_applicable"


class EnquiryWorkflowStatus(StrEnum):
    """Studio follow-up status for an enquiry."""

    NEW = "new"
    CONTACTED = "contacted"
    ARCHIVED = "archived"


class RecipientRole(StrEnum):
    """Target audience for a logged email delivery attempt."""

    ADMIN = "admin"
    VISITOR = "visitor"


def _utcnow() -> datetime:
    return datetime.now(timezone.utc)


class Enquiry(Base):
    """Stores contact form enquiries and WhatsApp chatbot leads."""

    __tablename__ = "enquiries"
    __table_args__ = (
        Index("ix_enquiries_created_at_desc", "created_at"),
        Index("ix_enquiries_source_status", "source", "status"),
    )

    id: Mapped[uuid.UUID] = mapped_column(
        Uuid(as_uuid=True),
        primary_key=True,
        default=uuid.uuid4,
    )
    source: Mapped[str] = mapped_column(
        String(32),
        nullable=False,
        index=True,
        default=EnquirySource.CONTACT_FORM,
    )
    name: Mapped[str] = mapped_column(String(120), nullable=False)
    email: Mapped[str | None] = mapped_column(String(255), nullable=True, index=True)
    phone: Mapped[str] = mapped_column(String(24), nullable=False)
    service: Mapped[str] = mapped_column(String(80), nullable=False)
    property_type: Mapped[str | None] = mapped_column(String(80), nullable=True)
    budget: Mapped[str] = mapped_column(String(80), nullable=False)
    message: Mapped[str | None] = mapped_column(Text, nullable=True)
    whatsapp_summary: Mapped[str | None] = mapped_column(Text, nullable=True)

    email_status: Mapped[str] = mapped_column(
        String(24),
        nullable=False,
        index=True,
        default=EmailStatus.PENDING,
    )
    admin_email_sent: Mapped[bool] = mapped_column(Boolean, nullable=False, default=False)
    visitor_autoreply_sent: Mapped[bool] = mapped_column(Boolean, nullable=False, default=False)
    email_attempts: Mapped[int] = mapped_column(Integer, nullable=False, default=0)
    email_error: Mapped[str | None] = mapped_column(Text, nullable=True)
    last_email_attempt_at: Mapped[datetime | None] = mapped_column(
        DateTime(timezone=True),
        nullable=True,
    )

    status: Mapped[str] = mapped_column(
        String(24),
        nullable=False,
        index=True,
        default=EnquiryWorkflowStatus.NEW,
    )
    ip_address: Mapped[str | None] = mapped_column(String(64), nullable=True)
    user_agent: Mapped[str | None] = mapped_column(String(255), nullable=True)

    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        nullable=False,
        default=_utcnow,
        server_default=func.now(),
    )
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        nullable=False,
        default=_utcnow,
        onupdate=_utcnow,
        server_default=func.now(),
    )

    email_logs: Mapped[list["EmailDeliveryLog"]] = relationship(
        back_populates="enquiry",
        cascade="all, delete-orphan",
        order_by="EmailDeliveryLog.attempted_at.desc()",
        lazy="selectin",
    )


class EmailDeliveryLog(Base):
    """Audit log for background email attempts and manual admin retries."""

    __tablename__ = "email_delivery_logs"

    id: Mapped[uuid.UUID] = mapped_column(
        Uuid(as_uuid=True),
        primary_key=True,
        default=uuid.uuid4,
    )
    enquiry_id: Mapped[uuid.UUID] = mapped_column(
        Uuid(as_uuid=True),
        ForeignKey("enquiries.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    recipient_role: Mapped[str] = mapped_column(String(24), nullable=False)
    recipient_email: Mapped[str] = mapped_column(String(255), nullable=False)
    status: Mapped[str] = mapped_column(String(24), nullable=False)
    error_message: Mapped[str | None] = mapped_column(Text, nullable=True)
    attempted_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        nullable=False,
        default=_utcnow,
        server_default=func.now(),
    )

    enquiry: Mapped[Enquiry] = relationship(back_populates="email_logs")
