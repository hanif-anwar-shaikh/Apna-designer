"""Pydantic v2 schema definitions."""

from app.schemas.common import HealthResponse, MessageResponse
from app.schemas.enquiry import (
    EmailDeliveryLogOut,
    EnquiryAdminDetail,
    EnquiryAdminListResponse,
    EnquiryAdminSummary,
    EnquiryCreate,
    EnquiryCreatedResponse,
    EnquiryStatusUpdate,
    RetryEmailResponse,
    WhatsAppLeadCreate,
    WhatsAppLeadResponse,
)

__all__ = [
    "HealthResponse",
    "MessageResponse",
    "EnquiryCreate",
    "EnquiryCreatedResponse",
    "WhatsAppLeadCreate",
    "WhatsAppLeadResponse",
    "EmailDeliveryLogOut",
    "EnquiryAdminSummary",
    "EnquiryAdminDetail",
    "EnquiryAdminListResponse",
    "EnquiryStatusUpdate",
    "RetryEmailResponse",
]
