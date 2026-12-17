from __future__ import annotations

from searchik.admin.mappers import topic_row_to_admin_out, user_row_to_admin_out
from searchik.admin.repository import AdminRepository, UserTopicCounts
from searchik.admin.schemas import AdminTopicListOut, AdminUserListOut
from searchik.entities import User
from searchik.exceptions import NotFoundError
from searchik.topics import service as topics_service
from searchik.topics.ports import Clock, TopicRepository, UserRepository
from searchik.topics.schemas import TopicOut


async def list_users(
    admin_repo: AdminRepository,
    *,
    q: str | None,
    offset: int,
    limit: int,
) -> AdminUserListOut:
    total = await admin_repo.count_users(q)
    rows = await admin_repo.list_users(q=q, offset=offset, limit=limit)
    counts = await admin_repo.topic_counts_for_users([row.id for row in rows])
    items = [
        user_row_to_admin_out(row, counts.get(row.id, UserTopicCounts(0, 0)))
        for row in rows
    ]
    return AdminUserListOut(items=items, total=total)


async def get_user(admin_repo: AdminRepository, user_id: int):
    row = await admin_repo.get_user_row(user_id)
    if row is None:
        raise NotFoundError("User not found")
    counts_map = await admin_repo.topic_counts_for_users([row.id])
    return user_row_to_admin_out(row, counts_map.get(row.id))


async def delete_user(admin_repo: AdminRepository, user_id: int) -> None:
    deleted = await admin_repo.delete_user(user_id)
    if not deleted:
        raise NotFoundError("User not found")


async def list_topics(
    admin_repo: AdminRepository,
    *,
    user_id: int | None,
    q: str | None,
    offset: int,
    limit: int,
) -> AdminTopicListOut:
    if user_id is not None and await admin_repo.get_user_row(user_id) is None:
        raise NotFoundError("User not found")
    total = await admin_repo.count_topics(user_id=user_id, q=q)
    rows = await admin_repo.list_topics(
        user_id=user_id, q=q, offset=offset, limit=limit
    )
    return AdminTopicListOut(
        items=[topic_row_to_admin_out(row) for row in rows],
        total=total,
    )


async def get_topic(admin_repo: AdminRepository, topic_id: int):
    row = await admin_repo.get_topic_row(topic_id)
    if row is None:
        raise NotFoundError("Topic not found")
    return topic_row_to_admin_out(row)


async def update_topic(
    *,
    admin_repo: AdminRepository,
    topic_repo: TopicRepository,
    user_repo: UserRepository,
    clock: Clock,
    topic_id: int,
    **kwargs,
) -> TopicOut:
    row = await admin_repo.get_topic_row(topic_id)
    if row is None:
        raise NotFoundError("Topic not found")
    owner = await user_repo.get_by_id(row.user_id)
    if owner is None:
        raise NotFoundError("User not found")
    update_kwargs = {
        "topic_repo": topic_repo,
        "clock": clock,
        "user": owner,
        "topic_id": topic_id,
        "prompt": kwargs.get("prompt"),
        "interval_hours": kwargs.get("interval_hours"),
        "is_active": kwargs.get("is_active"),
        "with_conclusions": kwargs.get("with_conclusions"),
        "with_sources": kwargs.get("with_sources"),
        "with_emojis": kwargs.get("with_emojis"),
    }
    if "category_tag" in kwargs:
        update_kwargs["category_tag"] = kwargs["category_tag"]
    topic = await topics_service.update_topic(**update_kwargs)  # type: ignore[arg-type]
    return TopicOut.model_validate(topic, from_attributes=True)


async def delete_topic(admin_repo: AdminRepository, topic_id: int) -> None:
    deleted = await admin_repo.delete_topic(topic_id)
    if not deleted:
        raise NotFoundError("Topic not found")


async def run_topic_now(
    *,
    admin_repo: AdminRepository,
    topic_repo: TopicRepository,
    clock: Clock,
    topic_id: int,
) -> TopicOut:
    row = await admin_repo.get_topic_row(topic_id)
    if row is None:
        raise NotFoundError("Topic not found")
    topic = await topics_service.run_topic_now(
        topic_repo=topic_repo,
        clock=clock,
        user_id=row.user_id,
        topic_id=topic_id,
    )
    return TopicOut.model_validate(topic, from_attributes=True)