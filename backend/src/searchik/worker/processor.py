from __future__ import annotations

import asyncio
from collections.abc import Callable

from sqlalchemy.ext.asyncio import AsyncSession, async_sessionmaker

from searchik.auth.repository import SqlAlchemyUserRepository
from searchik.config import Settings
from searchik.entities import Topic
from searchik.llm import LlmSearchAdapter
from searchik.logging import get_logger
from searchik.telegram.notifier import TelegramNotifier
from searchik.topics import service as topics_service
from searchik.topics.ports import Clock
from searchik.topics.repository import SqlAlchemyTopicRepository

logger = get_logger(__name__)

FormatFound = Callable[[str, str], str]
FormatUpdate = Callable[[str, str], str]


async def process_claimed_topics(
    *,
    session_factory: async_sessionmaker[AsyncSession],
    claimed: list[Topic],
    settings: Settings,
    clock: Clock,
    format_update: FormatUpdate,
    format_found: FormatFound,
    concurrency: int = 3,
) -> int:
    if not claimed:
        return 0

    search = LlmSearchAdapter(settings)
    notifier = TelegramNotifier(settings.bot_token)
    sem = asyncio.Semaphore(max(1, concurrency))

    async def process_one(claimed_topic: Topic) -> None:
        async with sem:
            async with session_factory() as db:
                topic_repo = SqlAlchemyTopicRepository(db)
                user_repo = SqlAlchemyUserRepository(db)
                try:
                    topic = await topic_repo.get_for_user_with_telegram(
                        claimed_topic.user_id, claimed_topic.id
                    )
                    if topic is None:
                        logger.warning(
                            "Due topic missing after claim topic_id=%s user_id=%s",
                            claimed_topic.id,
                            claimed_topic.user_id,
                        )
                        return
                    topic.next_run_at = claimed_topic.next_run_at
                    if topic.telegram_id is None:
                        topic.telegram_id = claimed_topic.telegram_id
                    await topics_service.process_topic(
                        topic_repo=topic_repo,
                        user_repo=user_repo,
                        search=search,
                        notifier=notifier,
                        clock=clock,
                        topic=topic,
                        format_update=format_update,
                        format_found=format_found,
                    )
                except Exception:
                    logger.exception(
                        "Due topic processing failed topic_id=%s",
                        claimed_topic.id,
                    )
                    await topic_repo.rollback()

    await asyncio.gather(*(process_one(item) for item in claimed))
    return len(claimed)