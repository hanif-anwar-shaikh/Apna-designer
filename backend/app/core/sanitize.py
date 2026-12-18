"""Input sanitization and normalization helpers."""

import re
import nh3

_CONTROL_CHARS_RE = re.compile(r"[\x00-\x08\x0b\x0c\x0e-\x1f\x7f]")
_INLINE_WHITESPACE_RE = re.compile(r"[ \t]+")
_MULTI_NEWLINE_RE = re.compile(r"\n{3,}")
_PHONE_ALLOWED_RE = re.compile(r"^\+?[\d\s\-().]{8,24}$")


def sanitize_text(value: str, *, multiline: bool = False) -> str:
    """Strip HTML tags via nh3, remove control bytes, and normalize whitespace."""
    cleaned = nh3.clean(value, tags=set())
    cleaned = _CONTROL_CHARS_RE.sub("", cleaned).replace("\r\n", "\n").replace("\r", "\n")
    if multiline:
        lines = [_INLINE_WHITESPACE_RE.sub(" ", line).strip() for line in cleaned.split("\n")]
        cleaned = "\n".join(lines).strip()
        return _MULTI_NEWLINE_RE.sub("\n\n", cleaned)
    return _INLINE_WHITESPACE_RE.sub(" ", cleaned).strip()


def normalize_phone(value: str) -> str:
    """Validate and normalize a phone/WhatsApp number to a clean display format."""
    cleaned = sanitize_text(value)
    if not _PHONE_ALLOWED_RE.match(cleaned):
        raise ValueError("Enter a valid phone number (10 to 15 digits).")
    digits = re.sub(r"\D", "", cleaned)
    if len(digits) < 10 or len(digits) > 15:
        raise ValueError("Phone number must contain between 10 and 15 digits.")
    if cleaned.startswith("+"):
        return f"+{digits}"
    if len(digits) == 10:
        return f"+91{digits}"
    return f"+{digits}"
