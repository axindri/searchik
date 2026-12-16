from __future__ import annotations

from typing import Any

from searchik.topics.snapshot import _BULLET_PREFIX_RE, _SOURCE_RE, _URL_RE
from searchik.topics.source_urls import sanitize_source_url


def _url_key(url: str) -> str:
    return url.rstrip("/").lower()


def extract_citation_urls(response: Any) -> list[str]:
    """Ordered citation URLs from Responses API web_search (url_citation annotations)."""
    seen: set[str] = set()
    ordered: list[str] = []
    for item in getattr(response, "output", None) or []:
        if getattr(item, "type", None) != "message":
            continue
        for part in getattr(item, "content", None) or []:
            for ann in getattr(part, "annotations", None) or []:
                if getattr(ann, "type", None) != "url_citation":
                    continue
                clean = sanitize_source_url(getattr(ann, "url", None))
                if not clean:
                    continue
                key = _url_key(clean)
                if key in seen:
                    continue
                seen.add(key)
                ordered.append(clean)
    return ordered


def extract_search_source_urls(response: Any) -> list[str]:
    """Fallback pool: all URLs returned in web_search_call.action.sources."""
    seen: set[str] = set()
    ordered: list[str] = []
    for item in getattr(response, "output", None) or []:
        if getattr(item, "type", None) != "web_search_call":
            continue
        action = getattr(item, "action", None)
        for src in getattr(action, "sources", None) or []:
            clean = sanitize_source_url(getattr(src, "url", None))
            if not clean:
                continue
            key = _url_key(clean)
            if key in seen:
                continue
            seen.add(key)
            ordered.append(clean)
    return ordered


def _is_bullet_line(line: str) -> bool:
    stripped = line.strip()
    if not stripped:
        return False
    return bool(_BULLET_PREFIX_RE.match(stripped))


def _set_line_source(line: str, url: str) -> str:
    trimmed = line.rstrip()
    if _SOURCE_RE.search(trimmed):
        return _SOURCE_RE.sub(f" — источник: {url}", trimmed, count=1)
    return f"{trimmed} — источник: {url}"


def _strip_line_source(line: str) -> str:
    trimmed = line.rstrip()
    if _SOURCE_RE.search(trimmed):
        return _SOURCE_RE.sub("", trimmed).rstrip()
    match = _URL_RE.search(trimmed)
    if match and match.start() > 0:
        return trimmed[: match.start()].rstrip(" —-–")
    return trimmed


def _current_line_url(line: str) -> str | None:
    match = _SOURCE_RE.search(line)
    if not match:
        url_match = _URL_RE.search(line)
        if not url_match:
            return None
        return sanitize_source_url(url_match.group(0))
    source = match.group(1)
    url_match = _URL_RE.search(source)
    if not url_match:
        return None
    return sanitize_source_url(url_match.group(0))


def reconcile_snapshot_sources(
    snapshot: str,
    *,
    citation_urls: list[str],
    search_urls: list[str] | None = None,
) -> str:
    """Align per-bullet source URLs with web_search citations (models often hallucinate paths)."""
    fallback = search_urls or []
    pool = citation_urls if citation_urls else fallback

    lines: list[str] = []
    bullet_idx = 0
    for line in snapshot.splitlines():
        if not _is_bullet_line(line):
            lines.append(line)
            continue

        url: str | None = None
        if bullet_idx < len(pool):
            url = pool[bullet_idx]
        else:
            url = _current_line_url(line)

        if url:
            lines.append(_set_line_source(line, url))
        else:
            lines.append(_strip_line_source(line))
        bullet_idx += 1

    return "\n".join(lines)