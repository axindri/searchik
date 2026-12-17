from __future__ import annotations

import json
import re
from dataclasses import dataclass
from typing import Any

from searchik.llm.prompts import NO_NEWS_EXACT
from searchik.topics.snapshot import strip_inline_bold

_JSON_FENCE_RE = re.compile(r"^```(?:json)?\s*", re.IGNORECASE)
_JSON_FENCE_TAIL_RE = re.compile(r"\s*```\s*$")


@dataclass(frozen=True)
class SearchNewsItem:
    title: str
    source: str | None
    date: str | None
    url: str | None
    summary: str | None
    emoji: str | None = None


@dataclass(frozen=True)
class SearchJsonResult:
    topic: str
    news: tuple[SearchNewsItem, ...]
    refused: bool = False


def _strip_json_fences(text: str) -> str:
    stripped = text.strip()
    stripped = _JSON_FENCE_RE.sub("", stripped)
    stripped = _JSON_FENCE_TAIL_RE.sub("", stripped)
    return stripped.strip()


def _coerce_news_emoji(raw: Any) -> str | None:
    text = _coerce_str(raw)
    if not text:
        return None
    token = text.split()[0]
    return token or None


def _coerce_str(value: Any) -> str:
    if value is None:
        return ""
    return str(value).strip()


def _parse_news_item(raw: Any) -> SearchNewsItem | None:
    if not isinstance(raw, dict):
        return None
    title = _coerce_str(
        raw.get("title")
        or raw.get("headline")
        or raw.get("fact")
        or raw.get("заголовок")
    )
    if not title:
        summary = _coerce_str(raw.get("summary") or raw.get("description"))
        if summary:
            title = summary[:160].rstrip()
        else:
            return None
    return SearchNewsItem(
        title=title,
        source=_coerce_str(raw.get("source") or raw.get("источник")) or None,
        date=_coerce_str(raw.get("date") or raw.get("published_at")) or None,
        url=_coerce_str(raw.get("url") or raw.get("link") or raw.get("source_url"))
        or None,
        summary=_coerce_str(raw.get("summary") or raw.get("description")) or None,
        emoji=_coerce_news_emoji(raw.get("emoji")),
    )


def try_parse_search_json(text: str) -> SearchJsonResult | None:
    """Parse LLM JSON search payload; return None if text is not JSON."""
    raw = _strip_json_fences(text)
    if not raw.startswith("{"):
        return None
    try:
        data = json.loads(raw)
    except json.JSONDecodeError:
        match = re.search(r"\{.*\}", raw, re.DOTALL)
        if not match:
            return None
        try:
            data = json.loads(match.group(0))
        except json.JSONDecodeError:
            return None
    if not isinstance(data, dict):
        return None

    status = _coerce_str(data.get("status")).lower()
    refused = bool(
        data.get("refused")
        or data.get("forbidden")
        or status in ("forbidden", "refused")
    )
    topic = _coerce_str(data.get("topic") or data.get("query"))
    news_raw = data.get("news") or data.get("items") or data.get("articles") or []
    if status == "no_news" and not news_raw:
        news_raw = []
    if not isinstance(news_raw, list):
        news_raw = []

    items: list[SearchNewsItem] = []
    for entry in news_raw:
        item = _parse_news_item(entry)
        if item is not None:
            items.append(item)

    return SearchJsonResult(topic=topic, news=tuple(items), refused=refused)


def _normalized_line(text: str) -> str:
    return " ".join(strip_inline_bold(text).lower().split())


def _coerce_title_and_summary(title: str, summary: str | None) -> tuple[str, str]:
    head = (title or "").strip()
    tail = (summary or "").strip()
    if tail:
        return head, tail
    if ". " in head:
        first, rest = head.split(". ", 1)
        first = first.strip()
        rest = rest.strip()
        if first and rest and len(first) <= 200:
            return first, rest
    return head, tail


def _bullet_prefix(emoji: str | None, *, with_emojis: bool) -> str:
    if with_emojis and emoji:
        return f"• {emoji} "
    return "• "


def render_search_json_to_snapshot(
    result: SearchJsonResult,
    *,
    with_sources: bool = False,
    with_conclusions: bool = False,
    with_emojis: bool = False,
) -> str:
    if result.refused:
        return "Эта тема недоступна: нельзя следить за запрещённым контентом."
    if not result.news:
        return NO_NEWS_EXACT

    lines: list[str] = []
    for item in result.news[:5]:
        prefix = _bullet_prefix(item.emoji, with_emojis=with_emojis)
        date_part = f"[{item.date}] " if item.date else ""
        body, summary = _coerce_title_and_summary(item.title, item.summary)
        if with_conclusions:
            summary = strip_inline_bold(summary)
        if summary and _normalized_line(summary) != _normalized_line(body):
            if with_conclusions:
                body = f"{body}. Вывод: {summary}"
            else:
                body = f"{body}. {summary}"
        line = f"{prefix}{date_part}{body}"
        if with_sources and item.url:
            line += f" — источник: {item.url}"
        elif with_sources and item.source:
            line += f" — источник: {item.source}"
        lines.append(line.strip())
    return "\n".join(lines)


def normalize_search_llm_output(
    text: str,
    *,
    with_sources: bool = False,
    with_conclusions: bool = False,
    with_emojis: bool = False,
) -> str:
    """Convert JSON search responses to legacy markdown snapshots; pass through bullets."""
    parsed = try_parse_search_json(text)
    if parsed is not None:
        return render_search_json_to_snapshot(
            parsed,
            with_sources=with_sources,
            with_conclusions=with_conclusions,
            with_emojis=with_emojis,
        )
    return text.strip()