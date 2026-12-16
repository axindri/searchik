from __future__ import annotations

from searchik.entities import Topic, TopicRun
from searchik.topics.models import Topic as TopicORM
from searchik.topics.models import TopicRun as TopicRunORM


def _normalize_search_status(row: TopicORM) -> str:
    raw = getattr(row, "search_status", None)
    if not raw:
        legacy = getattr(row, "setup_state", None)
        raw = legacy or "idle"
    if raw == "ready":
        return "idle"
    return raw or "idle"


def topic_to_domain(row: TopicORM, *, with_telegram: bool = False) -> Topic:
    telegram_id = None
    if with_telegram and row.user is not None:
        telegram_id = row.user.telegram_id
    return Topic(
        id=row.id,
        user_id=row.user_id,
        prompt=row.prompt,
        category_tag=getattr(row, "category_tag", None),
        interval_hours=row.interval_hours,
        is_active=bool(row.is_active),
        with_conclusions=bool(row.with_conclusions),
        with_sources=bool(getattr(row, "with_sources", False)),
        with_emojis=bool(getattr(row, "with_emojis", False)),
        last_run_at=row.last_run_at,
        next_run_at=row.next_run_at,
        last_snapshot=row.last_snapshot,
        search_status=_normalize_search_status(row),
        search_error=getattr(row, "search_error", None)
        or getattr(row, "setup_error", None),
        created_at=row.created_at,
        updated_at=row.updated_at,
        telegram_id=telegram_id,
    )


def run_to_domain(row: TopicRunORM) -> TopicRun:
    return TopicRun(
        id=row.id,
        topic_id=row.topic_id,
        started_at=row.started_at,
        status=row.status,
        finished_at=row.finished_at,
        raw_output=row.raw_output,
        delta_summary=row.delta_summary,
        error=row.error,
    )