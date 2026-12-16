from __future__ import annotations

import json
import re
from typing import Any

from openai import OpenAI

from searchik.config import Settings
from searchik.logging import get_logger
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

logger = get_logger(__name__)


def _client(settings: Settings) -> OpenAI:
    return OpenAI(
        api_key=settings.llm_api_key,
        base_url=settings.llm_openai_base_url,
    )


def _web_search_tools(settings: Settings) -> list[dict[str, Any]]:
    tool: dict[str, Any] = {"type": "web_search", "search_context_size": "high"}
    region = (settings.llm_search_region or "").strip()
    if region:
        tool["user_location"] = {"region": region}
    return [tool]


def _chat_messages(
    *,
    system: str,
    user: str,
) -> list[dict[str, str]]:
    return [
        {"role": "system", "content": system},
        {"role": "user", "content": user},
    ]


def _chat_completion_text(
    client: OpenAI,
    *,
    model: str,
    messages: list[dict[str, str]],
    max_tokens: int,
) -> str:
    response = client.chat.completions.create(
        model=model,
        messages=messages,
        temperature=0.0,
        max_tokens=max_tokens,
    )
    message = response.choices[0].message
    return (message.content or "").strip()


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
    system = search_system_prompt(
        with_conclusions=with_conclusions,
        with_sources=with_sources,
        with_emojis=with_emojis,
        category_tag=category_tag,
        user_prompt=user_prompt,
    )
    user = search_user_message(user_prompt, category_tag=category_tag)
    model = settings.llm_model

    text = ""
    response: Any | None = None
    try:
        response = client.responses.create(
            model=model,
            input=[
                {"role": "system", "content": system},
                {"role": "user", "content": user},
            ],
            tools=_web_search_tools(settings),
            temperature=0.0,
            max_output_tokens=1200,
        )
        text = getattr(response, "output_text", None) or ""
    except Exception as exc:
        logger.warning(
            "LLM responses+web_search failed (%s), falling back to chat.completions",
            exc,
        )
        text = _chat_completion_text(
            client,
            model=model,
            messages=_chat_messages(system=system, user=user),
            max_tokens=1200,
        )

    if with_sources and response is not None:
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
    system = delta_system_prompt(
        with_conclusions=with_conclusions,
        with_sources=with_sources,
        with_emojis=with_emojis,
        category_tag=category_tag,
    )
    user = delta_user_message(user_prompt, prev, nxt, category_tag=category_tag)
    text = _chat_completion_text(
        client,
        model=settings.llm_model,
        messages=_chat_messages(system=system, user=user),
        max_tokens=1000,
    )
    data = _extract_json(text)
    has_delta = bool(data.get("has_delta"))
    summary = _clip(_normalize_no_news(str(data.get("summary") or ""), empty_ok=True))
    if summary == NO_NEWS_EXACT:
        has_delta = False
        summary = ""
    return {"has_delta": has_delta, "summary": summary}