from __future__ import annotations

from searchik.adapters.telegram.messages import send_telegram_message


class TelegramNotifier:
    def __init__(self, bot_token: str) -> None:
        self._bot_token = bot_token

    async def send(self, chat_id: int, text: str) -> bool:
        return await send_telegram_message(self._bot_token, chat_id, text)
