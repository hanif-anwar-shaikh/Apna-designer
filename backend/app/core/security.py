"""Admin API key authentication dependency."""

import secrets

from fastapi import Depends, HTTPException, Security, status
from fastapi.security import APIKeyHeader, HTTPAuthorizationCredentials, HTTPBearer

from app.core.config import Settings, get_settings

_api_key_header = APIKeyHeader(name="X-Admin-Key", auto_error=False)
_bearer_scheme = HTTPBearer(auto_error=False)


async def require_admin_key(
    header_key: str | None = Security(_api_key_header),
    bearer_creds: HTTPAuthorizationCredentials | None = Security(_bearer_scheme),
    settings: Settings = Depends(get_settings),
) -> str:
    """Verify admin API key from X-Admin-Key header or Bearer token in constant time."""
    configured_key = settings.ADMIN_API_KEY.strip()
    if not configured_key:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Admin authentication is not configured on the server.",
        )

    provided_key = header_key or (bearer_creds.credentials if bearer_creds else None)
    if not provided_key or not secrets.compare_digest(provided_key.strip(), configured_key):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid or missing admin credentials.",
            headers={"WWW-Authenticate": "Bearer"},
        )
    return "admin"
