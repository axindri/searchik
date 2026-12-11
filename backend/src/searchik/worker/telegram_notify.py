from __future__ import annotations

import httpx

from searchik.core.logger import get_logger

logger = get_logger(__name__)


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
        "text": text[:4000],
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
