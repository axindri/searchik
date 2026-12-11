from __future__ import annotations

from searchik.domain.entities import Topic, TopicRun, User
from searchik.models import Topic as TopicORM
from searchik.models import TopicRun as TopicRunORM
from searchik.models import User as UserORM


def user_to_domain(row: UserORM) -> User:
    return User(
        id=row.id,
        telegram_id=row.telegram_id,
        username=row.username,
        first_name=row.first_name,
        last_name=row.last_name,
        language_code=row.language_code,
        photo_url=row.photo_url,
        is_premium=bool(row.is_premium),
        raw_user=dict(row.raw_user or {}),
        created_at=row.created_at,
        updated_at=row.updated_at,
    )


def topic_to_domain(row: TopicORM, *, with_telegram: bool = False) -> Topic:
    telegram_id = None
    if with_telegram and row.user is not None:
        telegram_id = row.user.telegram_id
    return Topic(
        id=row.id,
        user_id=row.user_id,
        prompt=row.prompt,
        interval_hours=row.interval_hours,
        is_active=bool(row.is_active),
        with_conclusions=bool(row.with_conclusions),
        with_sources=bool(getattr(row, "with_sources", False)),
        last_run_at=row.last_run_at,
        next_run_at=row.next_run_at,
        last_snapshot=row.last_snapshot,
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
