"""IP-based rate limiter configuration using SlowAPI."""

from fastapi import Request
from fastapi.responses import JSONResponse
from slowapi import Limiter
from slowapi.errors import RateLimitExceeded

from app.core.config import get_settings


def get_client_ip(request: Request) -> str:
    """Extract client IP, respecting X-Forwarded-For from reverse proxy."""
    forwarded_for = request.headers.get("x-forwarded-for")
    if forwarded_for:
        first_ip = forwarded_for.split(",")[0].strip()
        if first_ip:
            return first_ip
    if request.client and request.client.host:
        return request.client.host
    return "127.0.0.1"


settings = get_settings()

limiter = Limiter(
    key_func=get_client_ip,
    enabled=settings.RATELIMIT_ENABLED,
    headers_enabled=True,
)


async def rate_limit_exceeded_handler(request: Request, exc: RateLimitExceeded) -> JSONResponse:
    """Return structured 429 response when an IP exceeds rate limits."""
    return JSONResponse(
        status_code=429,
        content={
            "detail": "Too many requests from your connection. Please wait a moment and try again.",
            "error": "rate_limit_exceeded",
        },
        headers={"Retry-After": "60"},
    )
