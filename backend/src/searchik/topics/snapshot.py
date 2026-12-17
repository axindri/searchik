from __future__ import annotations

import re
from dataclasses import dataclass
from datetime import datetime

from searchik.topics.source_urls import sanitize_source_url


_BULLET_PREFIX_RE = re.compile(r"^(?:•|\*(?!\*)|[+\-–—]|\d+[.)])\s+")
_DATE_BRACKET_RE = re.compile(r"^\[([^\]]+)\]\s*")
_SOURCE_RE = re.compile(
    r"\s+[—\-–]\s*источник\s*:\s*(.+)$",
    re.IGNORECASE,
)
_URL_RE = re.compile(r"https?://[^\s<>\]]+", re.IGNORECASE)
_CONCLUSION_RE = re.compile(
    r"(?:^|[.!?]\s+|;\s+)Вывод:\s*(.+)$",
    re.IGNORECASE,
)
_LEDE_AFTER_TITLE_RE = re.compile(r"^(.+?)\.\s+(\S.{29,})$", re.DOTALL)
_INLINE_BOLD_RE = re.compile(r"\*\*(.+?)\*\*")


def strip_inline_bold(text: str) -> str:
    """Remove **markers**; used for conclusions shown as plain blockquotes."""
    out = text
    while True:
        replaced = _INLINE_BOLD_RE.sub(r"\1", out)
        if replaced == out:
            break
        out = replaced
    return out.replace("**", "")


@dataclass(frozen=True)
class SnapshotItem:
    fact: str
    date: str | None = None
    conclusion: str | None = None
    source_label: str | None = None
    source_url: str | None = None


@dataclass(frozen=True)
class ParsedSnapshot:
    items: list[SnapshotItem]
    plain: str | None = None


_DATE_FORMATS = ("%d.%m.%Y", "%d.%m.%y")


def _parse_item_date(value: str | None) -> datetime | None:
    if not value:
        return None
    text = value.strip()
    for fmt in _DATE_FORMATS:
        try:
            return datetime.strptime(text, fmt)
        except ValueError:
            continue
    return None


def sort_items_by_date_desc(items: list[SnapshotItem]) -> list[SnapshotItem]:
    """Newest dated items first; items without a parseable date keep order at the end."""

    def sort_key(pair: tuple[int, SnapshotItem]) -> tuple[int, float, int]:
        index, item = pair
        parsed = _parse_item_date(item.date)
        if parsed is None:
            return (1, 0.0, index)
        return (0, -parsed.timestamp(), index)

    return [
        item
        for _, item in sorted(enumerate(items), key=sort_key)
    ]


def split_conclusion(fact: str) -> tuple[str, str | None]:
    text = fact.strip()
    if not text:
        return "", None
    conclusion_match = _CONCLUSION_RE.search(text)
    if not conclusion_match:
        return text, None
    raw_conclusion = conclusion_match.group(1).strip() or None
    conclusion = (
        strip_inline_bold(raw_conclusion) if raw_conclusion else None
    )
    body = text[: conclusion_match.start()].rstrip(" .;:")
    return body, conclusion or None


def split_fact_lede(fact: str) -> tuple[str, str | None]:
    """Headline + following sentence when stored without «Вывод:»."""
    text = fact.strip()
    if not text:
        return "", None
    match = _LEDE_AFTER_TITLE_RE.match(text)
    if not match:
        return text, None
    head = match.group(1).strip()
    tail = match.group(2).strip()
    if head and tail:
        return head, tail
    return text, None


def parse_snapshot(text: str) -> ParsedSnapshot:
    raw = (text or "").strip()
    if not raw:
        return ParsedSnapshot(items=[], plain="")

    lowered = raw.lower()
    if "недоступна" in lowered or lowered.startswith("нового не найдено"):
        return ParsedSnapshot(items=[], plain=raw)

    items: list[SnapshotItem] = []
    for line in raw.splitlines():
        line = line.strip()
        if not line:
            continue
        line = _BULLET_PREFIX_RE.sub("", line)

        date: str | None = None
        date_match = _DATE_BRACKET_RE.match(line)
        if date_match:
            date = date_match.group(1).strip() or None
            line = line[date_match.end() :].strip()

        source_label: str | None = None
        source_url: str | None = None
        source_match = _SOURCE_RE.search(line)
        if source_match:
            fact = line[: source_match.start()].strip()
            source = source_match.group(1).strip()
            url_match = _URL_RE.search(source)
            if url_match:
                source_url = sanitize_source_url(url_match.group(0))
                source_label = source[: url_match.start()].strip() or None
            else:
                source_label = source or None
        else:
            url_match = _URL_RE.search(line)
            if url_match:
                fact = line[: url_match.start()].strip().rstrip("—-– ")
                source_url = sanitize_source_url(url_match.group(0))
            else:
                fact = line

        if not fact and not source_url and not source_label:
            continue

        fact_text = fact or (source_label or source_url or "")
        body, conclusion = split_conclusion(fact_text)
        if conclusion is None and body:
            body, lede = split_fact_lede(body)
            conclusion = lede
        items.append(
            SnapshotItem(
                fact=body or fact_text,
                date=date,
                conclusion=conclusion,
                source_label=source_label,
                source_url=source_url,
            )
        )

    if not items:
        return ParsedSnapshot(items=[], plain=raw)
    return ParsedSnapshot(items=sort_items_by_date_desc(items), plain=None)
