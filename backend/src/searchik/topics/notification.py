from __future__ import annotations

import logging

from searchik.auth.quiet_hours import resolve_notification_delivery
from searchik.entities import User
from searchik.topics.ports import Clock, NotifierPort

logger = logging.getLogger(__name__)


async def send_auto_notification(
    *,
    user: User | None,
    notifier: NotifierPort,
    clock: Clock,
    chat_id: int,
    text: str,
) -> bool:
    mode = resolve_notification_delivery(user, clock.now()) if user else "normal"
    if mode == "skip":
        logger.info("Skipped auto notification during quiet hours chat_id=%s", chat_id)
        return False
    return await notifier.send(chat_id, text, silent=(mode == "silent"))