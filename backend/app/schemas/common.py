"""Shared Pydantic response schemas."""

from datetime import datetime

from pydantic import BaseModel


class HealthResponse(BaseModel):
    """Health check response indicating API and database status."""

    status: str
    database: str
    service: str
    timestamp: datetime


class MessageResponse(BaseModel):
    """Generic status message response."""

    message: str
