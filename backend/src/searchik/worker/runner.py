from __future__ import annotations

import asyncio

from searchik.clock import SystemClock
from searchik.config import get_settings
from searchik.logging import get_logger
from searchik.database import SessionLocal, init_db
from searchik.telegram import message_found, message_update
from searchik.topics import service as topics_service
from searchik.topics.repository import SqlAlchemyTopicRepository
from searchik.worker.processor import process_claimed_topics

logger = get_logger(__name__)


async def tick() -> None:
    settings = get_settings()
    clock = SystemClock()
    async with SessionLocal() as db:
        claimed = await topics_service.claim_due_topics(
            topic_repo=SqlAlchemyTopicRepository(db),
            clock=clock,
            limit=20,
        )
    if not claimed:
        return
    count = await process_claimed_topics(
        session_factory=SessionLocal,
        claimed=claimed,
        settings=settings,
        clock=clock,
        format_update=message_update,
        format_found=message_found,
        concurrency=settings.worker_concurrency,
    )
    logger.info("Processed %s due topics", count)


async def run_forever() -> None:
    settings = get_settings()
    await init_db()
    logger.info(
        "Worker started tick=%ss concurrency=%s model=%s",
        settings.worker_tick_seconds,
        settings.worker_concurrency,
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