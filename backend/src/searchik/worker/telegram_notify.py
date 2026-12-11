from __future__ import annotations

import httpx

from searchik.core.logger import get_logger

logger = get_logger(__name__)


async def send_telegram_message(
    bot_token: str,
    chat_id: int,
    text: str,
) -> None:
    url = f"https://api.telegram.org/bot{bot_token}/sendMessage"
    payload = {
        "chat_id": chat_id,
        "text": text[:4000],
        "disable_web_page_preview": True,
    }
    async with httpx.AsyncClient(timeout=30.0) as client:
        response = await client.post(url, json=payload)
        if response.status_code >= 400:
            logger.error(
                "Telegram sendMessage failed: %s %s",
                response.status_code,
                response.text,
            )
            response.raise_for_status()
