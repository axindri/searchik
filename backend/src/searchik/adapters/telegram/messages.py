from __future__ import annotations

import re

import httpx

from searchik.core.logger import get_logger
from searchik.core.settings import get_settings

logger = get_logger(__name__)

# Characters Telegram MarkdownV2 requires to be escaped outside formatting markers.
_MARKDOWN_SPECIAL = re.compile(r"([_*\[\]()~`>#+\-=|{}.!])")
_BODY_LIMIT = 3400


def escape_md(value: str) -> str:
    text = value.replace("\\", "\\\\")
    return _MARKDOWN_SPECIAL.sub(r"\\\1", text)


def _bot_tag(bot_username: str | None = None) -> str:
    username = (bot_username or get_settings().bot_username).lstrip("@").strip()
    if not username:
        return ""
    # Mentions stay tappable in MarkdownV2 when special chars are escaped.
    return f"\n\n@{escape_md(username)}"


def message_found(
    prompt: str,
    body: str,
    *,
    bot_username: str | None = None,
) -> str:
    return (
        "🔎 *Вот что нашлось*\n"
        f"_{escape_md(prompt.strip())}_\n\n"
        f"{escape_md(body.strip()[:_BODY_LIMIT])}"
        f"{_bot_tag(bot_username)}"
    )


def message_watching(
    prompt: str,
    *,
    bot_username: str | None = None,
) -> str:
    return (
        "👀 *Следим*\n"
        "Напишу, когда появится новое\\.\n\n"
        f"_{escape_md(prompt.strip())}_"
        f"{_bot_tag(bot_username)}"
    )


def message_update(
    prompt: str,
    summary: str,
    *,
    bot_username: str | None = None,
) -> str:
    return (
        "✨ *Есть новое*\n"
        f"_{escape_md(prompt.strip())}_\n\n"
        f"{escape_md(summary.strip()[:_BODY_LIMIT])}"
        f"{_bot_tag(bot_username)}"
    )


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

    url = f"https://api.telegram.org/bot{bot_token}/sendMessage"
    payload = {
        "chat_id": chat_id,
        "text": text[:4096],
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
