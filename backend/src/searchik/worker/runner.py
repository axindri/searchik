from __future__ import annotations

import asyncio
from datetime import datetime, timezone

from sqlalchemy.ext.asyncio import AsyncSession

from searchik.core.enums import TopicRunStatus
from searchik.core.logger import get_logger
from searchik.core.settings import Settings, get_settings
from searchik.db import SessionLocal, init_db
from searchik.models import Topic, TopicRun
from searchik.services.topics import claim_due_topics
from searchik.worker.telegram_notify import send_telegram_message
from searchik.worker.yandex import compare_delta, search_topic

logger = get_logger(__name__)


def _utcnow() -> datetime:
    return datetime.now(timezone.utc)


async def _notify_user(settings: Settings, topic: Topic, text: str) -> bool:
    if topic.user is None:
        logger.error("No user loaded for topic_id=%s", topic.id)
        return False
    return await send_telegram_message(
        settings.bot_token,
        topic.user.telegram_id,
        text,
    )


async def process_topic(db: AsyncSession, settings: Settings, topic: Topic) -> None:
    started = _utcnow()
    run = TopicRun(
        topic_id=topic.id,
        started_at=started,
        status=TopicRunStatus.ERROR.value,
    )
    db.add(run)
    await db.flush()

    try:
        if not settings.yandex_api_key or not settings.yandex_folder_id:
            raise RuntimeError("Yandex API is not configured")

        new_snapshot = await asyncio.to_thread(search_topic, settings, topic.prompt)
        previous = topic.last_snapshot
        is_baseline = not previous or not previous.strip()

        if is_baseline:
            topic.last_snapshot = new_snapshot
            topic.last_run_at = _utcnow()
            run.status = TopicRunStatus.BASELINE.value
            run.raw_output = new_snapshot
            run.delta_summary = None
            run.finished_at = _utcnow()
            await db.commit()
            logger.info("Baseline saved for topic_id=%s", topic.id)
            return

        delta = await asyncio.to_thread(
            compare_delta,
            settings,
            user_prompt=topic.prompt,
            previous_snapshot=previous,
            new_snapshot=new_snapshot,
        )

        topic.last_snapshot = new_snapshot
        topic.last_run_at = _utcnow()
        run.raw_output = new_snapshot
        run.finished_at = _utcnow()

        if delta.get("has_delta") and delta.get("summary"):
            run.status = TopicRunStatus.OK.value
            run.delta_summary = delta["summary"]
            await db.commit()

            message = (
                f"Обновление по теме:\n{topic.prompt}\n\n"
                f"{delta['summary']}"
            )
            sent = await _notify_user(settings, topic, message)
            if sent:
                logger.info("Delta notified for topic_id=%s", topic.id)
            else:
                logger.error(
                    "Delta saved but Telegram notify failed topic_id=%s chat_id=%s",
                    topic.id,
                    topic.user.telegram_id if topic.user else None,
                )
        else:
            run.status = TopicRunStatus.NO_DELTA.value
            run.delta_summary = None
            await db.commit()
            logger.info("No delta for topic_id=%s", topic.id)
    except Exception as exc:
        logger.exception("Topic processing failed topic_id=%s", topic.id)
        run.status = TopicRunStatus.ERROR.value
        run.error = str(exc)[:2000]
        run.finished_at = _utcnow()
        topic.last_run_at = _utcnow()
        await db.commit()


async def tick(settings: Settings) -> None:
    async with SessionLocal() as db:
        topics = await claim_due_topics(db, limit=20)
        if not topics:
            return
        logger.info("Claimed %s due topics", len(topics))
        for topic in topics:
            await process_topic(db, settings, topic)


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
            await tick(settings)
        except Exception:
            logger.exception("Worker tick failed")
        await asyncio.sleep(settings.worker_tick_seconds)


def main() -> None:
    asyncio.run(run_forever())
