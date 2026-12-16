from __future__ import annotations

import asyncio

from searchik.clock import SystemClock
from searchik.config import get_settings
from searchik.logging import get_logger
from searchik.database import SessionLocal, init_db
from searchik.telegram import message_found, message_update
from searchik.telegram.notifier import TelegramNotifier
from searchik.topics import service as topics_service
from searchik.auth.repository import SqlAlchemyUserRepository
from searchik.topics.repository import SqlAlchemyTopicRepository
from searchik.yandex import LlmSearchAdapter

logger = get_logger(__name__)


async def tick() -> None:
    settings = get_settings()
    async with SessionLocal() as db:
        count = await topics_service.run_due_topics(
            topic_repo=SqlAlchemyTopicRepository(db),
            user_repo=SqlAlchemyUserRepository(db),
            search=LlmSearchAdapter(settings),
            notifier=TelegramNotifier(settings.bot_token),
            clock=SystemClock(),
            format_update=message_update,
            format_found=message_found,
            limit=20,
        )
        if count:
            logger.info("Claimed %s due topics", count)


async def run_forever() -> None:
    settings = get_settings()
    await init_db()
    logger.info(
        "Worker started tick=%ss model=%s",
        settings.worker_tick_seconds,
        settings.llm_chat_model,
    )
    while True:
        try:
            await tick()
        except Exception:
            logger.exception("Worker tick failed")
        await asyncio.sleep(settings.worker_tick_seconds)


def main() -> None:
    asyncio.run(run_forever())