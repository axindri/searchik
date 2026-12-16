from __future__ import annotations

import json
import re
from typing import Any

from openai import OpenAI

from searchik.config import Settings
from searchik.yandex.prompts import (
    NO_NEWS_EXACT,
    SNAPSHOT_MAX_CHARS,
    delta_system_prompt,
    search_system_prompt,
    delta_user_message,
    search_user_message,
)
from searchik.yandex.source_urls import (
    extract_citation_urls,
    extract_search_source_urls,
    reconcile_snapshot_sources,
)


def _client(settings: Settings) -> OpenAI:
    return OpenAI(
        api_key=settings.yandex_api_key,
        base_url=f"{settings.yandex_ai_endpoint.rstrip('/')}/v1",
        project=settings.yandex_folder_id,
    )


_NO_NEWS_LINE_RE = re.compile(
    r"^(?:•\s*)?нового не найдено",
    re.IGNORECASE,
)


def _is_no_news_only_line(line: str) -> bool:
    return bool(_NO_NEWS_LINE_RE.match(line.strip()))


def _normalize_no_news(text: str, *, empty_ok: bool = False) -> str:
    """Collapse pure «no news» answers; strip stray no-news bullets from lists."""
    stripped = text.strip()
    if not stripped:
        return "" if empty_ok else NO_NEWS_EXACT
    if "\n" not in stripped and _is_no_news_only_line(stripped):
        return NO_NEWS_EXACT

    lines = [line for line in stripped.splitlines() if line.strip()]
    kept = [line for line in lines if not _is_no_news_only_line(line)]
    if not kept:
        return NO_NEWS_EXACT
    if len(kept) == len(lines):
        return stripped
    return "\n".join(kept)


def _clip(text: str, limit: int = SNAPSHOT_MAX_CHARS) -> str:
    trimmed = text.strip()
    if len(trimmed) <= limit:
        return trimmed
    return trimmed[: limit - 1].rstrip() + "…"


def search_topic(
    settings: Settings,
    user_prompt: str,
    *,
    with_conclusions: bool = False,
    with_sources: bool = False,
    with_emojis: bool = False,
    category_tag: str | None = None,
) -> str:
    client = _client(settings)
    response = client.responses.create(
        model=settings.yandex_model_uri,
        input=[
            {
                "role": "system",
                "content": search_system_prompt(
                    with_conclusions=with_conclusions,
                    with_sources=with_sources,
                    with_emojis=with_emojis,
                    category_tag=category_tag,
                    user_prompt=user_prompt,
                ),
            },
            {
                "role": "user",
                "content": search_user_message(
                    user_prompt, category_tag=category_tag
                ),
            },
        ],
        tools=[
            {
                "type": "web_search",
                "search_context_size": "high",
                "user_location": {"region": settings.yandex_search_region},
            }
        ],
        include=["web_search_call.action.sources"],
        temperature=0.0,
        max_output_tokens=1200,
    )
    text = getattr(response, "output_text", None) or ""
    if with_sources:
        citations = extract_citation_urls(response)
        searched = extract_search_source_urls(response)
        text = reconcile_snapshot_sources(
            text,
            citation_urls=citations,
            search_urls=searched,
        )
    return _clip(_normalize_no_news(text))


def _extract_json(text: str) -> dict[str, Any]:
    text = text.strip()
    try:
        return json.loads(text)
    except json.JSONDecodeError:
        match = re.search(r"\{.*\}", text, re.DOTALL)
        if not match:
            raise
        return json.loads(match.group(0))


def compare_delta(
    settings: Settings,
    *,
    user_prompt: str,
    previous_snapshot: str | None,
    new_snapshot: str,
    with_conclusions: bool = False,
    with_sources: bool = False,
    with_emojis: bool = False,
    category_tag: str | None = None,
) -> dict[str, Any]:
    if not previous_snapshot or not previous_snapshot.strip():
        return {"has_delta": False, "summary": ""}

    prev = _clip(previous_snapshot)
    nxt = _clip(new_snapshot)

    client = _client(settings)
    response = client.responses.create(
        model=settings.yandex_model_uri,
        input=[
            {
                "role": "system",
                "content": delta_system_prompt(
                    with_conclusions=with_conclusions,
                    with_sources=with_sources,
                    with_emojis=with_emojis,
                    category_tag=category_tag,
                ),
            },
            {
                "role": "user",
                "content": delta_user_message(
                    user_prompt, prev, nxt, category_tag=category_tag
                ),
            },
        ],
        temperature=0.0,
        max_output_tokens=1000,
    )
    text = getattr(response, "output_text", None) or ""
    data = _extract_json(text)
    has_delta = bool(data.get("has_delta"))
    summary = _clip(_normalize_no_news(str(data.get("summary") or ""), empty_ok=True))
    if summary == NO_NEWS_EXACT:
        has_delta = False
        summary = ""
    return {"has_delta": has_delta, "summary": summary}
