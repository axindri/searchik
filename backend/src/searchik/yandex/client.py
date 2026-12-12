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


def _client(settings: Settings) -> OpenAI:
    return OpenAI(
        api_key=settings.yandex_api_key,
        base_url=f"{settings.yandex_ai_endpoint.rstrip('/')}/v1",
        project=settings.yandex_folder_id,
    )


def _normalize_no_news(text: str, *, empty_ok: bool = False) -> str:
    """Collapse verbose «no news» variants to the exact canonical phrase."""
    stripped = text.strip()
    if not stripped:
        return "" if empty_ok else NO_NEWS_EXACT
    lowered = stripped.lower()
    if lowered.startswith("нового не найдено"):
        return NO_NEWS_EXACT
    if lowered.startswith("•") and "нового не найдено" in lowered:
        return NO_NEWS_EXACT
    return stripped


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
                ),
            },
            {
                "role": "user",
                "content": search_user_message(user_prompt),
            },
        ],
        tools=[
            {
                "type": "web_search",
                "search_context_size": "high",
                "user_location": {"region": settings.yandex_search_region},
            }
        ],
        temperature=0.0,
        max_output_tokens=1200,
    )
    text = getattr(response, "output_text", None) or ""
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
                ),
            },
            {
                "role": "user",
                "content": delta_user_message(user_prompt, prev, nxt),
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
