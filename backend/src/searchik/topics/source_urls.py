from __future__ import annotations

from urllib.parse import urlparse

_PLACEHOLDER_HOSTS = frozenset(
    {
        "example.com",
        "example.org",
        "example.net",
        "localhost",
        "127.0.0.1",
        "test",
        "placeholder.com",
    }
)


def sanitize_source_url(raw: str | None) -> str | None:
    if not raw:
        return None
    url = raw.strip()
    url = url.replace("**", "").replace("*", "")
    url = url.rstrip(".,);]>")
    if not url.lower().startswith(("http://", "https://")):
        return None
    try:
        parsed = urlparse(url)
    except ValueError:
        return None
    host = (parsed.netloc or "").lower().split(":")[0].removeprefix("www.")
    if not host or "." not in host:
        return None
    if host in _PLACEHOLDER_HOSTS:
        return None
    return url