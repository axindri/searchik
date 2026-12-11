from datetime import datetime, timedelta, timezone

from fastapi import HTTPException, status
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload

from searchik.core.enums import MAX_TOPIC_INTERVAL_HOURS, MIN_TOPIC_INTERVAL_HOURS
from searchik.models import Topic, TopicRun, User
from searchik.schemas.topics import TopicCreate, TopicUpdate


def _utcnow() -> datetime:
    return datetime.now(timezone.utc)


def compute_next_run_at(
    interval_hours: int,
    *,
    from_time: datetime | None = None,
) -> datetime:
    base = from_time or _utcnow()
    return base + timedelta(hours=interval_hours)


async def list_topics(db: AsyncSession, user: User) -> list[Topic]:
    result = await db.execute(
        select(Topic)
        .where(Topic.user_id == user.id)
        .order_by(Topic.created_at.desc())
    )
    return list(result.scalars().all())


async def create_topic(db: AsyncSession, user: User, data: TopicCreate) -> Topic:
    now = _utcnow()
    snapshot = (data.initial_snapshot or "").strip() or None
    topic = Topic(
        user_id=user.id,
        prompt=data.prompt.strip(),
        interval_hours=int(data.interval_hours),
        is_active=True,
        last_snapshot=snapshot,
        last_run_at=now if snapshot else None,
        next_run_at=compute_next_run_at(int(data.interval_hours), from_time=now)
        if snapshot
        else now,
    )
    db.add(topic)
    await db.commit()
    await db.refresh(topic)
    return topic


async def get_user_topic_with_user(
    db: AsyncSession,
    user: User,
    topic_id: int,
) -> Topic:
    result = await db.execute(
        select(Topic)
        .options(selectinload(Topic.user))
        .where(Topic.id == topic_id, Topic.user_id == user.id)
    )
    topic = result.scalar_one_or_none()
    if topic is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Topic not found")
    return topic


async def schedule_topic_now(db: AsyncSession, topic: Topic) -> Topic:
    topic.next_run_at = _utcnow()
    if not topic.is_active:
        topic.is_active = True
    await db.commit()
    await db.refresh(topic)
    return topic


async def get_user_topic(db: AsyncSession, user: User, topic_id: int) -> Topic:
    result = await db.execute(
        select(Topic).where(Topic.id == topic_id, Topic.user_id == user.id)
    )
    topic = result.scalar_one_or_none()
    if topic is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Topic not found")
    return topic


async def update_topic(
    db: AsyncSession,
    user: User,
    topic_id: int,
    data: TopicUpdate,
) -> Topic:
    topic = await get_user_topic(db, user, topic_id)
    payload = data.model_dump(exclude_unset=True)

    if "prompt" in payload and payload["prompt"] is not None:
        topic.prompt = payload["prompt"].strip()

    if "interval_hours" in payload and payload["interval_hours"] is not None:
        interval = int(payload["interval_hours"])
        if not (MIN_TOPIC_INTERVAL_HOURS <= interval <= MAX_TOPIC_INTERVAL_HOURS):
            raise HTTPException(
                status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
                detail=(
                    f"interval_hours must be between "
                    f"{MIN_TOPIC_INTERVAL_HOURS} and {MAX_TOPIC_INTERVAL_HOURS}"
                ),
            )
        topic.interval_hours = interval
        if topic.last_run_at is not None:
            topic.next_run_at = compute_next_run_at(interval, from_time=topic.last_run_at)
        else:
            topic.next_run_at = _utcnow()

    if "is_active" in payload and payload["is_active"] is not None:
        topic.is_active = payload["is_active"]
        if topic.is_active and topic.next_run_at is None:
            topic.next_run_at = _utcnow()

    await db.commit()
    await db.refresh(topic)
    return topic


async def delete_topic(db: AsyncSession, user: User, topic_id: int) -> None:
    topic = await get_user_topic(db, user, topic_id)
    await db.delete(topic)
    await db.commit()


async def list_topic_runs(
    db: AsyncSession,
    user: User,
    topic_id: int,
    *,
    limit: int = 20,
) -> list[TopicRun]:
    await get_user_topic(db, user, topic_id)
    result = await db.execute(
        select(TopicRun)
        .where(TopicRun.topic_id == topic_id)
        .order_by(TopicRun.started_at.desc())
        .limit(limit)
    )
    return list(result.scalars().all())


async def claim_due_topics(db: AsyncSession, *, limit: int = 20) -> list[Topic]:
    now = _utcnow()
    result = await db.execute(
        select(Topic)
        .options(selectinload(Topic.user))
        .where(
            Topic.is_active.is_(True),
            Topic.next_run_at.is_not(None),
            Topic.next_run_at <= now,
        )
        .order_by(Topic.next_run_at.asc())
        .limit(limit)
        .with_for_update(skip_locked=True)
    )
    topics = list(result.scalars().all())
    for topic in topics:
        topic.next_run_at = compute_next_run_at(topic.interval_hours, from_time=now)
    if topics:
        await db.commit()
        for topic in topics:
            await db.refresh(topic, attribute_names=["user"])
    return topics
