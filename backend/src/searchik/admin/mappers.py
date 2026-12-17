from __future__ import annotations

from searchik.admin.repository import UserTopicCounts
from searchik.admin.schemas import AdminTopicOut, AdminUserOut
from searchik.auth.models import User as UserORM
from searchik.topics.mappers import topic_to_domain
from searchik.topics.models import Topic as TopicORM
from searchik.topics.schemas import TopicOut


def user_row_to_admin_out(row: UserORM, counts: UserTopicCounts | None = None) -> AdminUserOut:
    counts = counts or UserTopicCounts(total=0, active=0)
    return AdminUserOut(
        id=row.id,
        telegram_id=row.telegram_id,
        username=row.username,
        first_name=row.first_name,
        last_name=row.last_name,
        photo_url=row.photo_url,
        is_premium=bool(row.is_premium),
        quiet_hours_enabled=bool(row.quiet_hours_enabled),
        created_at=row.created_at,
        updated_at=row.updated_at,
        topic_count=counts.total,
        active_topic_count=counts.active,
    )


def topic_row_to_admin_out(row: TopicORM) -> AdminTopicOut:
    topic = TopicOut.model_validate(topic_to_domain(row), from_attributes=True)
    user = row.user
    return AdminTopicOut(
        **topic.model_dump(),
        user_id=row.user_id,
        user_telegram_id=int(user.telegram_id) if user else 0,
        user_username=user.username if user else None,
        user_first_name=user.first_name if user else None,
        user_last_name=user.last_name if user else None,
    )