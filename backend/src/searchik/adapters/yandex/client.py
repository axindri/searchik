from __future__ import annotations

import json
import re
from typing import Any

from openai import OpenAI

from searchik.core.settings import Settings
from searchik.adapters.yandex.prompts import (
    DELTA_SYSTEM_PROMPT,
    SEARCH_SYSTEM_PROMPT,
    SNAPSHOT_MAX_CHARS,
)


def _client(settings: Settings) -> OpenAI:
    return OpenAI(
        api_key=settings.yandex_api_key,
        base_url=f"{settings.yandex_ai_endpoint.rstrip('/')}/v1",
        project=settings.yandex_folder_id,
    )


def _clip(text: str, limit: int = SNAPSHOT_MAX_CHARS) -> str:
    trimmed = text.strip()
    if len(trimmed) <= limit:
        return trimmed
    return trimmed[: limit - 1].rstrip() + "…"


def search_topic(settings: Settings, user_prompt: str) -> str:
    client = _client(settings)
    response = client.responses.create(
        model=settings.yandex_model_uri,
        input=[
            {"role": "system", "content": SEARCH_SYSTEM_PROMPT},
            {"role": "user", "content": user_prompt},
        ],
        tools=[
            {
                "type": "web_search",
                "search_context_size": "low",
                "user_location": {"region": settings.yandex_search_region},
            }
        ],
        temperature=0.0,
        max_output_tokens=800,
    )
    text = getattr(response, "output_text", None) or ""
    return _clip(text)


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
) -> dict[str, Any]:
    if not previous_snapshot or not previous_snapshot.strip():
        return {"has_delta": False, "summary": ""}

    prev = _clip(previous_snapshot)
    nxt = _clip(new_snapshot)

    client = _client(settings)
    response = client.responses.create(
        model=settings.yandex_model_uri,
        input=[
            {"role": "system", "content": DELTA_SYSTEM_PROMPT},
            {
                "role": "user",
                "content": (
                    f"Тема пользователя:\n{user_prompt}\n\n"
                    f"Предыдущий снимок:\n{prev}\n\n"
                    f"Новый снимок:\n{nxt}"
                ),
            },
        ],
        temperature=0.0,
        max_output_tokens=800,
    )
    text = getattr(response, "output_text", None) or ""
    data = _extract_json(text)
    has_delta = bool(data.get("has_delta"))
    summary = _clip(str(data.get("summary") or ""))
    return {"has_delta": has_delta, "summary": summary}
