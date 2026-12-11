from __future__ import annotations

import re

import httpx

from searchik.core.logger import get_logger
from searchik.core.settings import get_settings

logger = get_logger(__name__)

TELEGRAM_MESSAGE_MAX = 4096
TOPIC_TITLE_MAX = 80
_ELLIPSIS = "…"

_MARKDOWN_SPECIAL = re.compile(r"([_*\[\]()~`>#+\-=|{}.!])")
_URL_RE = re.compile(r"https?://[^\s<>\]]+", re.IGNORECASE)
_BULLET_PREFIX_RE = re.compile(r"^(?:[•*+\-–—]|\d+[.)])\s+")
_SOURCE_RE = re.compile(
    r"\s+[—\-–]\s*источник\s*:\s*(.+)$",
    re.IGNORECASE,
)


def escape_md(value: str) -> str:
    text = value.replace("\\", "\\\\")
    return _MARKDOWN_SPECIAL.sub(r"\\\1", text)


def truncate_title(prompt: str, max_len: int = TOPIC_TITLE_MAX) -> str:
    text = " ".join(prompt.split())
    if len(text) <= max_len:
        return text
    if max_len <= 1:
        return _ELLIPSIS
    return text[: max_len - 1].rstrip(" .,;:—-") + _ELLIPSIS


def _escape_link_url(url: str) -> str:
    return url.replace("\\", "\\\\").replace(")", "\\)")


def _inline_link(label: str, url: str) -> str:
    return f"[{escape_md(label)}]({_escape_link_url(url)})"


def format_result_body(body: str) -> str:
    text = body.strip()
    if not text:
        return ""

    lowered = text.lower()
    if "недоступна" in lowered or lowered.startswith("нового не найдено"):
        return escape_md(text)

    formatted: list[str] = []
    for raw in text.splitlines():
        line = raw.strip()
        if not line:
            continue
        line = _BULLET_PREFIX_RE.sub("", line)

        source_match = _SOURCE_RE.search(line)
        if source_match:
            fact = line[: source_match.start()].strip()
            source = source_match.group(1).strip()
            url_match = _URL_RE.search(source)
            if url_match:
                url = url_match.group(0).rstrip(".,);]")
                label = source[: url_match.start()].strip() or "источник"
                piece = (
                    f"• {escape_md(fact)} — {_inline_link(label, url)}"
                    if fact
                    else f"• {_inline_link(label, url)}"
                )
            else:
                piece = (
                    f"• {escape_md(fact)} — источник: {escape_md(source)}"
                    if fact
                    else f"• источник: {escape_md(source)}"
                )
            formatted.append(piece)
            continue

        url_match = _URL_RE.search(line)
        if url_match:
            fact = line[: url_match.start()].strip().rstrip("—-– ")
            url = url_match.group(0).rstrip(".,);]")
            if fact:
                formatted.append(
                    f"• {escape_md(fact)} — {_inline_link('источник', url)}"
                )
            else:
                formatted.append(f"• {_inline_link('источник', url)}")
            continue

        formatted.append(f"• {escape_md(line)}")

    return "\n".join(formatted) if formatted else escape_md(text)


def _clip_body(body_md: str, budget: int) -> str:
    if budget <= 0:
        return ""
    if len(body_md) <= budget:
        return body_md

    marker = escape_md(_ELLIPSIS)
    soft = max(0, budget - len(marker) - 1)
    kept: list[str] = []
    used = 0
    for line in body_md.splitlines():
        need = len(line) if not kept else len(line) + 1
        if used + need > soft:
            break
        kept.append(line)
        used += need

    if not kept:
        return body_md[: max(0, budget - len(marker))] + marker

    return "\n".join(kept) + "\n" + marker


def _bot_tag(bot_username: str | None = None) -> str:
    username = (bot_username or get_settings().bot_username).lstrip("@").strip()
    if not username:
        return ""
    return f"\n\n@{escape_md(username)}"


def _compose(
    header: str,
    body: str,
    *,
    bot_username: str | None = None,
) -> str:
    footer = _bot_tag(bot_username)
    body_md = format_result_body(body)
    reserved = len(header) + len(footer)
    budget = max(0, TELEGRAM_MESSAGE_MAX - reserved)
    return header + _clip_body(body_md, budget) + footer


def message_found(
    prompt: str,
    body: str,
    *,
    bot_username: str | None = None,
) -> str:
    title = escape_md(truncate_title(prompt))
    header = f"🔎 *Вот что нашлось*\n_{title}_\n\n"
    return _compose(header, body, bot_username=bot_username)


def message_watching(
    prompt: str,
    *,
    bot_username: str | None = None,
) -> str:
    title = escape_md(truncate_title(prompt))
    text = (
        "👀 *Следим*\n"
        "Напишу, когда появится новое\\.\n\n"
        f"_{title}_"
        f"{_bot_tag(bot_username)}"
    )
    if len(text) <= TELEGRAM_MESSAGE_MAX:
        return text
    return text[:TELEGRAM_MESSAGE_MAX]


def message_update(
    prompt: str,
    summary: str,
    *,
    bot_username: str | None = None,
) -> str:
    title = escape_md(truncate_title(prompt))
    header = f"✨ *Есть новое*\n_{title}_\n\n"
    return _compose(header, summary, bot_username=bot_username)


async def send_telegram_message(
    bot_token: str,
    chat_id: int,
    text: str,
) -> bool:
    if chat_id <= 1:
        logger.warning(
            "Skip Telegram notify: invalid chat_id=%s (set DEBUG_TELEGRAM_ID for local)",
            chat_id,
        )
        return False

    payload_text = text if len(text) <= TELEGRAM_MESSAGE_MAX else text[:TELEGRAM_MESSAGE_MAX]

    url = f"https://api.telegram.org/bot{bot_token}/sendMessage"
    payload = {
        "chat_id": chat_id,
        "text": payload_text,
        "parse_mode": "MarkdownV2",
        "disable_web_page_preview": True,
    }
    try:
        async with httpx.AsyncClient(timeout=30.0) as client:
            response = await client.post(url, json=payload)
    except httpx.HTTPError:
        logger.exception("Telegram sendMessage network error chat_id=%s", chat_id)
        return False

    if response.status_code >= 400:
        logger.error(
            "Telegram sendMessage failed chat_id=%s: %s %s",
            chat_id,
            response.status_code,
            response.text,
        )
        return False

    logger.info("Telegram message sent chat_id=%s", chat_id)
    return True
