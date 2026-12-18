"""Application configuration loaded from environment variables."""

from functools import lru_cache
import json
import os
import re
from typing import Annotated
from urllib.parse import parse_qsl, urlencode, urlsplit, urlunsplit

from pydantic import Field, field_validator
from pydantic_settings import BaseSettings, NoDecode, SettingsConfigDict


def normalize_async_database_url(raw_url: str) -> tuple[str, bool]:
    """Normalize Postgres/Neon URLs for asyncpg and detect whether SSL is required.

    Neon and Vercel Postgres supply URLs like:
      postgres://user:pass@host/db?sslmode=require&channel_binding=require
    asyncpg requires postgresql+asyncpg:// and rejects sslmode/channel_binding query args.
    """
    url = raw_url.strip()
    if url.startswith("sqlite"):
        return url, False

    if url.startswith("postgres://"):
        url = "postgresql+asyncpg://" + url[len("postgres://") :]
    elif url.startswith("postgresql://"):
        url = "postgresql+asyncpg://" + url[len("postgresql://") :]
    elif url.startswith("postgresql+psycopg://"):
        url = "postgresql+asyncpg://" + url[len("postgresql+psycopg://") :]

    parts = urlsplit(url)
    query_pairs = parse_qsl(parts.query, keep_blank_values=True)
    requires_ssl = False
    filtered_pairs: list[tuple[str, str]] = []

    for key, val in query_pairs:
        lower_key = key.lower()
        if lower_key == "sslmode":
            if val.lower() in {"require", "verify-ca", "verify-full"}:
                requires_ssl = True
            continue
        if lower_key == "channel_binding":
            continue
        if lower_key == "ssl" and val.lower() in {"true", "1", "require"}:
            requires_ssl = True
            continue
        filtered_pairs.append((key, val))

    if ".neon.tech" in parts.netloc.lower() and not requires_ssl:
        requires_ssl = True

    clean_query = urlencode(filtered_pairs)
    normalized = urlunsplit((parts.scheme, parts.netloc, parts.path, clean_query, parts.fragment))
    return normalized, requires_ssl


class Settings(BaseSettings):
    """Typed environment settings for the Apna designer backend."""

    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        case_sensitive=True,
        extra="ignore",
    )

    APP_NAME: str = "Apna designer API"
    APP_ENV: str = "development"
    DEBUG: bool = False
    API_V1_PREFIX: str = "/api/v1"
    SITE_URL: str = "http://localhost:4200"

    CORS_ORIGINS: Annotated[list[str], NoDecode] = Field(
        default_factory=lambda: ["http://localhost:4200", "http://localhost:4000"]
    )

    BUSINESS_NAME: str = "Apna designer"
    BUSINESS_CITY: str = "Mumbai"
    WHATSAPP_NUMBER: str = "918652871374"
    ADMIN_NOTIFICATION_EMAIL: str = "apnadesigner247@gmail.com"

    DATABASE_URL: str = (
        "postgresql+asyncpg://apna_user:change_this_strong_postgres_password@localhost:5432/apna_designer"
    )
    ADMIN_API_KEY: str = ""

    SMTP_ENABLED: bool = True
    SMTP_HOST: str = "smtp.gmail.com"
    SMTP_PORT: int = 587
    SMTP_USERNAME: str = ""
    SMTP_PASSWORD: str = ""
    SMTP_FROM_NAME: str = "Apna designer Mumbai"
    SMTP_FROM_EMAIL: str = "apnadesigner247@gmail.com"
    SMTP_USE_TLS: bool = False
    SMTP_STARTTLS: bool = True
    SMTP_TIMEOUT_SECONDS: int = 15
    NOTIFY_ADMIN_ON_WHATSAPP_LEAD: bool = True

    RATELIMIT_ENABLED: bool = True
    RATE_LIMIT_ENQUIRY: str = "5/minute"
    RATE_LIMIT_WHATSAPP: str = "8/minute"
    RATE_LIMIT_ADMIN: str = "30/minute"

    @field_validator("CORS_ORIGINS", mode="before")
    @classmethod
    def parse_cors_origins(cls, value: str | list[str]) -> list[str]:
        """Support comma-separated strings or JSON arrays in CORS_ORIGINS."""
        if isinstance(value, list):
            return [origin.strip().rstrip("/") for origin in value if origin.strip()]
        raw = value.strip()
        if not raw:
            return []
        if raw.startswith("["):
            parsed = json.loads(raw)
            return [str(origin).strip().rstrip("/") for origin in parsed if str(origin).strip()]
        return [origin.strip().rstrip("/") for origin in raw.split(",") if origin.strip()]

    @property
    def whatsapp_digits(self) -> str:
        """Return only numeric digits for constructing wa.me deep links."""
        return re.sub(r"\D", "", self.WHATSAPP_NUMBER)

    @property
    def database_url_asyncpg(self) -> str:
        """Return asyncpg-compatible SQLAlchemy connection URL."""
        normalized, _ = normalize_async_database_url(self.DATABASE_URL)
        return normalized

    @property
    def database_requires_ssl(self) -> bool:
        """Whether the database URL requires TLS (e.g. Neon Postgres)."""
        _, requires_ssl = normalize_async_database_url(self.DATABASE_URL)
        return requires_ssl

    @property
    def is_serverless(self) -> bool:
        """Detect Vercel serverless runtime where post-response tasks freeze."""
        return os.getenv("VERCEL") == "1" or bool(os.getenv("VERCEL_ENV"))

    @property
    def effective_cors_origins(self) -> list[str]:
        """Merge configured CORS_ORIGINS with Vercel deployment URLs when present."""
        origins = list(self.CORS_ORIGINS)
        for env_key in ("VERCEL_URL", "VERCEL_PROJECT_PRODUCTION_URL"):
            host = os.getenv(env_key, "").strip().rstrip("/")
            if host:
                origin = host if host.startswith("http") else f"https://{host}"
                if origin not in origins:
                    origins.append(origin)
        return origins


@lru_cache
def get_settings() -> Settings:
    """Return cached settings instance."""
    return Settings()
