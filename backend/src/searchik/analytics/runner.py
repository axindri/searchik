from __future__ import annotations

import asyncio
from datetime import datetime, timezone

from sqlalchemy import func, select

from searchik.analytics.models import AdminAnalyticsState
from searchik.analytics.report import (
    build_admin_digest_messages,
    collect_snapshot,
    period_has_changes,
)
from searchik.auth.admins import resolve_admin_telegram_ids
from searchik.config import get_settings
from searchik.database import SessionLocal, init_db
from searchik.feedback.models import Feedback
from searchik.feedback.repository import SqlAlchemyFeedbackRepository
from searchik.logging import get_logger
from searchik.telegram.messages import send_telegram_message

logger = get_logger(__name__)


async def _load_or_init_cursor(db) -> AdminAnalyticsState:
    row = await db.get(AdminAnalyticsState, 1)
    if row is not None:
        return row
    now = datetime.now(timezone.utc)
    row = AdminAnalyticsState(id=1, last_report_at=now, last_notified_feedback_id=0)
    db.add(row)
    await db.flush()
    return row


async def _bootstrap_feedback_cursor(db, cursor: AdminAnalyticsState) -> None:
    if cursor.last_notified_feedback_id != 0:
        return
    max_id = int(
        await db.scalar(select(func.coalesce(func.max(Feedback.id), 0))) or 0
    )
    if max_id > 0:
        cursor.last_notified_feedback_id = max_id
        logger.info(
            "Feedback notify cursor bootstrapped to max_id=%s (skip backlog)",
            max_id,
        )


async def _load_pending_feedback(
    db,
    *,
    cursor: AdminAnalyticsState,
) -> list[Feedback]:
    await _bootstrap_feedback_cursor(db, cursor)
    repo = SqlAlchemyFeedbackRepository(db)
    return await repo.list_after_id(cursor.last_notified_feedback_id, limit=30)


async def tick() -> None:
    settings = get_settings()
    admin_ids = sorted(resolve_admin_telegram_ids(settings))
    bot_token = settings.analytics_bot_token
    if not admin_ids:
        logger.warning("ADMIN_TELEGRAM_IDS not set — analytics tick skipped")
        return
    if not bot_token:
        logger.warning("ADMIN_BOT_TOKEN not set — analytics tick skipped")
        return

    now = datetime.now(timezone.utc)
    async with SessionLocal() as db:
        cursor = await _load_or_init_cursor(db)

        pending_feedback = await _load_pending_feedback(db, cursor=cursor)

        since = cursor.last_report_at
        if since.tzinfo is None:
            since = since.replace(tzinfo=timezone.utc)

        snapshot = await collect_snapshot(db, since=since, until=now)
        cursor.last_report_at = now

        if not period_has_changes(
            snapshot,
            feedback_new=len(pending_feedback),
        ):
            await db.commit()
            logger.info(
                "Admin analytics skipped (no changes) users_new=%s topics_new=%s "
                "feedback_new=%s",
                snapshot.users_new,
                snapshot.topics_new,
                len(pending_feedback),
            )
            return

        messages = build_admin_digest_messages(
            snapshot,
            interval_minutes=settings.analytics_interval_minutes,
            feedback_rows=pending_feedback,
        )

        for admin_id in admin_ids:
            for index, text in enumerate(messages):
                sent = await send_telegram_message(
                    bot_token,
                    admin_id,
                    text,
                )
                if not sent:
                    logger.error(
                        "Admin analytics report not delivered chat_id=%s part=%s/%s",
                        admin_id,
                        index + 1,
                        len(messages),
                    )
                    await db.rollback()
                    return

        if pending_feedback:
            cursor.last_notified_feedback_id = pending_feedback[-1].id

        await db.commit()
        logger.info(
            "Admin analytics sent users_total=%s users_new=%s topics_new=%s "
            "feedback_new=%s",
            snapshot.users_total,
            snapshot.users_new,
            snapshot.topics_new,
            len(pending_feedback),
        )


async def run_forever() -> None:
    settings = get_settings()
    await init_db()
    interval = max(1, settings.analytics_interval_minutes) * 60
    logger.info(
        "Analytics worker started interval=%sm admin_ids=%s",
        settings.analytics_interval_minutes,
        ",".join(str(i) for i in sorted(resolve_admin_telegram_ids(settings)))
        or "(disabled)",
    )
    if settings.analytics_bot_token:
        logger.info("Analytics uses ADMIN_BOT_TOKEN")
    else:
        logger.warning("Analytics: ADMIN_BOT_TOKEN missing — reports will not send")
    while True:
        try:
            await tick()
        except Exception:
            logger.exception("Analytics tick failed")
        await asyncio.sleep(interval)


def main() -> None:
    asyncio.run(run_forever())