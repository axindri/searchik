from __future__ import annotations

import asyncio

from searchik.adapters.sqlalchemy.clock import SystemClock
from searchik.adapters.sqlalchemy.topic_repository import SqlAlchemyTopicRepository
from searchik.adapters.telegram import message_update
from searchik.adapters.telegram.notifier import TelegramNotifier
from searchik.adapters.yandex.search_adapter import YandexSearchAdapter
from searchik.application.process_topic import run_due_topics
from searchik.core.logger import get_logger
from searchik.core.settings import get_settings
from searchik.db import SessionLocal, init_db

logger = get_logger(__name__)


async def tick() -> None:
    settings = get_settings()
    async with SessionLocal() as db:
        topic_repo = SqlAlchemyTopicRepository(db)
        count = await run_due_topics(
            topic_repo=topic_repo,
            search=YandexSearchAdapter(settings),
            notifier=TelegramNotifier(settings.bot_token),
            clock=SystemClock(),
            format_update=message_update,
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
        settings.yandex_model,
    )
    while True:
        try:
            await tick()
        except Exception:
            logger.exception("Worker tick failed")
        await asyncio.sleep(settings.worker_tick_seconds)


def main() -> None:
    asyncio.run(run_forever())
