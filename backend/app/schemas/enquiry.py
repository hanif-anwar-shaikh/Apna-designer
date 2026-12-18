"""Pydantic v2 request and response schemas for enquiries and leads."""

from datetime import datetime
from typing import Any
import uuid

from pydantic import BaseModel, ConfigDict, EmailStr, Field, field_validator

from app.core.sanitize import normalize_phone, sanitize_text
from app.models.enquiry import EmailStatus, EnquirySource, EnquiryWorkflowStatus


def _clean_single_line(value: Any) -> Any:
    if isinstance(value, str):
        return sanitize_text(value, multiline=False)
    return value


def _clean_multi_line(value: Any) -> Any:
    if isinstance(value, str):
        return sanitize_text(value, multiline=True)
    return value


def _clean_optional_single_line(value: Any) -> Any:
    if isinstance(value, str):
        cleaned = sanitize_text(value, multiline=False)
        return cleaned or None
    return value


class EnquiryCreate(BaseModel):
    """Contact form submission payload."""

    name: str = Field(..., min_length=2, max_length=120)
    email: EmailStr
    phone: str = Field(..., min_length=8, max_length=24)
    service: str = Field(..., min_length=2, max_length=80)
    budget: str = Field(..., min_length=2, max_length=80)
    message: str = Field(..., min_length=10, max_length=3000)
    # Honeypot anti-spam trap; legitimate browsers leave this empty/hidden.
    website: str | None = Field(default=None, max_length=255)

    @field_validator("name", "service", "budget", mode="before")
    @classmethod
    def sanitize_short_fields(cls, value: Any) -> Any:
        return _clean_single_line(value)

    @field_validator("email", mode="before")
    @classmethod
    def sanitize_email(cls, value: Any) -> Any:
        if isinstance(value, str):
            return sanitize_text(value).lower()
        return value

    @field_validator("message", mode="before")
    @classmethod
    def sanitize_message(cls, value: Any) -> Any:
        return _clean_multi_line(value)

    @field_validator("phone")
    @classmethod
    def validate_phone(cls, value: str) -> str:
        return normalize_phone(value)


class EnquiryCreatedResponse(BaseModel):
    """Response returned immediately after persisting a contact enquiry."""

    id: uuid.UUID
    source: EnquirySource
    email_status: EmailStatus
    message: str
    created_at: datetime


class WhatsAppLeadCreate(BaseModel):
    """Guided WhatsApp chatbot lead payload."""

    service: str = Field(..., min_length=2, max_length=80)
    property_type: str = Field(..., min_length=2, max_length=80)
    budget: str = Field(..., min_length=2, max_length=80)
    name: str = Field(..., min_length=2, max_length=120)
    phone: str = Field(..., min_length=8, max_length=24)
    email: EmailStr | None = None
    message: str | None = Field(default=None, max_length=1500)
    website: str | None = Field(default=None, max_length=255)

    @field_validator("service", "property_type", "budget", "name", mode="before")
    @classmethod
    def sanitize_short_fields(cls, value: Any) -> Any:
        return _clean_single_line(value)

    @field_validator("email", mode="before")
    @classmethod
    def sanitize_optional_email(cls, value: Any) -> Any:
        cleaned = _clean_optional_single_line(value)
        return cleaned.lower() if isinstance(cleaned, str) else cleaned

    @field_validator("message", mode="before")
    @classmethod
    def sanitize_optional_message(cls, value: Any) -> Any:
        if isinstance(value, str):
            cleaned = sanitize_text(value, multiline=True)
            return cleaned or None
        return value

    @field_validator("phone")
    @classmethod
    def validate_phone(cls, value: str) -> str:
        return normalize_phone(value)


class WhatsAppLeadResponse(BaseModel):
    """Response returned with saved lead ID and prefilled wa.me link."""

    id: uuid.UUID
    source: EnquirySource
    email_status: EmailStatus
    whatsapp_summary: str
    wa_url: str
    created_at: datetime


class EmailDeliveryLogOut(BaseModel):
    """Serialized email attempt log entry."""

    model_config = ConfigDict(from_attributes=True)

    id: uuid.UUID
    recipient_role: str
    recipient_email: str
    status: str
    error_message: str | None
    attempted_at: datetime


class EnquiryAdminSummary(BaseModel):
    """Summary row for admin enquiries listing."""

    model_config = ConfigDict(from_attributes=True)

    id: uuid.UUID
    source: str
    name: str
    email: str | None
    phone: str
    service: str
    property_type: str | None
    budget: str
    message: str | None
    email_status: str
    admin_email_sent: bool
    visitor_autoreply_sent: bool
    email_attempts: int
    email_error: str | None
    last_email_attempt_at: datetime | None
    status: str
    created_at: datetime
    updated_at: datetime


class EnquiryAdminDetail(EnquiryAdminSummary):
    """Full enquiry detail including delivery log history."""

    whatsapp_summary: str | None
    ip_address: str | None
    user_agent: str | None
    email_logs: list[EmailDeliveryLogOut]


class EnquiryAdminListResponse(BaseModel):
    """Paginated list of enquiries for the protected admin endpoint."""

    items: list[EnquiryAdminSummary]
    total: int
    limit: int
    offset: int


class EnquiryStatusUpdate(BaseModel):
    """Payload to update an enquiry's workflow status."""

    status: EnquiryWorkflowStatus


class RetryEmailResponse(BaseModel):
    """Response returned when an admin retries failed enquiry emails."""

    id: uuid.UUID
    email_status: EmailStatus
    message: str
