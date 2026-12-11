from __future__ import annotations

import json
import re
from typing import Any

from openai import OpenAI

from searchik.core.settings import Settings
from searchik.adapters.yandex.prompts import DELTA_SYSTEM_PROMPT, SEARCH_SYSTEM_PROMPT


def _client(settings: Settings) -> OpenAI:
    return OpenAI(
        api_key=settings.yandex_api_key,
        base_url=f"{settings.yandex_ai_endpoint.rstrip('/')}/v1",
        project=settings.yandex_folder_id,
    )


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
        max_output_tokens=1000,
    )
    text = getattr(response, "output_text", None) or ""
    return text.strip()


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

    client = _client(settings)
    response = client.responses.create(
        model=settings.yandex_model_uri,
        input=[
            {"role": "system", "content": DELTA_SYSTEM_PROMPT},
            {
                "role": "user",
                "content": (
                    f"Тема пользователя:\n{user_prompt}\n\n"
                    f"Предыдущий снимок:\n{previous_snapshot}\n\n"
                    f"Новый снимок:\n{new_snapshot}"
                ),
            },
        ],
        temperature=0.0,
        max_output_tokens=500,
    )
    text = getattr(response, "output_text", None) or ""
    data = _extract_json(text)
    has_delta = bool(data.get("has_delta"))
    summary = str(data.get("summary") or "").strip()
    return {"has_delta": has_delta, "summary": summary}
