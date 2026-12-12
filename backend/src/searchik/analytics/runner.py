from __future__ import annotations

import asyncio
from datetime import datetime, timezone

from sqlalchemy import select

from searchik.analytics.models import AdminAnalyticsState
from searchik.analytics.report import (
    collect_snapshot,
    format_admin_report,
    period_has_changes,
)
from searchik.config import get_settings
from searchik.database import SessionLocal, init_db
from searchik.logging import get_logger
from searchik.telegram.messages import send_telegram_message

logger = get_logger(__name__)


async def _load_or_init_cursor(db) -> AdminAnalyticsState:
    row = await db.get(AdminAnalyticsState, 1)
    if row is not None:
        return row
    now = datetime.now(timezone.utc)
    row = AdminAnalyticsState(id=1, last_report_at=now)
    db.add(row)
    await db.flush()
    return row


async def tick() -> None:
    settings = get_settings()
    admin_id = settings.admin_telegram_id
    bot_token = settings.analytics_bot_token
    if not admin_id:
        logger.warning("ADMIN_TELEGRAM_ID not set — analytics tick skipped")
        return
    if not bot_token:
        logger.warning("ADMIN_BOT_TOKEN not set — analytics tick skipped")
        return

    now = datetime.now(timezone.utc)
    async with SessionLocal() as db:
        cursor = await _load_or_init_cursor(db)
        since = cursor.last_report_at
        if since.tzinfo is None:
            since = since.replace(tzinfo=timezone.utc)

        snapshot = await collect_snapshot(db, since=since, until=now)
        cursor.last_report_at = now

        if not period_has_changes(snapshot):
            await db.commit()
            logger.info(
                "Admin analytics skipped (no changes) users_new=%s topics_new=%s",
                snapshot.users_new,
                snapshot.topics_new,
            )
            return

        text = format_admin_report(
            snapshot,
            interval_minutes=settings.analytics_interval_minutes,
        )

        sent = await send_telegram_message(
            bot_token,
            admin_id,
            text,
        )
        if not sent:
            logger.error("Admin analytics report not delivered chat_id=%s", admin_id)
            await db.rollback()
            return

        await db.commit()
        logger.info(
            "Admin analytics sent users_total=%s users_new=%s topics_new=%s",
            snapshot.users_total,
            snapshot.users_new,
            snapshot.topics_new,
        )


async def run_forever() -> None:
    settings = get_settings()
    await init_db()
    interval = max(1, settings.analytics_interval_minutes) * 60
    logger.info(
        "Analytics worker started interval=%sm admin_id=%s",
        settings.analytics_interval_minutes,
        settings.admin_telegram_id or "(disabled)",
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