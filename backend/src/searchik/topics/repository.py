from __future__ import annotations

from datetime import datetime

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload

from searchik.topics.mappers import run_to_domain, topic_to_domain
from searchik.entities import Topic, TopicRun
from searchik.topics.constants import TopicSearchStatus
from searchik.topics.rules import compute_next_run_at
from searchik.topics.models import Topic as TopicORM
from searchik.topics.models import TopicRun as TopicRunORM


class SqlAlchemyTopicRepository:
    def __init__(self, db: AsyncSession) -> None:
        self._db = db

    async def list_for_user(self, user_id: int) -> list[Topic]:
        result = await self._db.execute(
            select(TopicORM)
            .where(TopicORM.user_id == user_id)
            .order_by(TopicORM.created_at.desc())
        )
        return [topic_to_domain(row) for row in result.scalars().all()]

    async def get_for_user(self, user_id: int, topic_id: int) -> Topic | None:
        result = await self._db.execute(
            select(TopicORM).where(
                TopicORM.id == topic_id, TopicORM.user_id == user_id
            )
        )
        row = result.scalar_one_or_none()
        return topic_to_domain(row) if row else None

    async def get_for_user_with_telegram(
        self, user_id: int, topic_id: int
    ) -> Topic | None:
        result = await self._db.execute(
            select(TopicORM)
            .options(selectinload(TopicORM.user))
            .where(TopicORM.id == topic_id, TopicORM.user_id == user_id)
        )
        row = result.scalar_one_or_none()
        return topic_to_domain(row, with_telegram=True) if row else None

    async def create(
        self,
        *,
        user_id: int,
        prompt: str,
        interval_hours: int,
        initial_snapshot: str | None,
        now: datetime,
        with_conclusions: bool = False,
        with_sources: bool = True,
        with_emojis: bool = False,
        category_tag: str | None = None,
    ) -> Topic:
        snapshot = (initial_snapshot or "").strip() or None
        if snapshot:
            search_status = TopicSearchStatus.IDLE.value
            next_run = compute_next_run_at(interval_hours, from_time=now)
            last_run = now
        else:
            search_status = TopicSearchStatus.QUEUED.value
            next_run = now
            last_run = None
        row = TopicORM(
            user_id=user_id,
            prompt=prompt,
            category_tag=category_tag,
            interval_hours=interval_hours,
            is_active=True,
            with_conclusions=with_conclusions,
            with_sources=with_sources,
            with_emojis=with_emojis,
            last_snapshot=snapshot,
            search_status=search_status,
            search_error=None,
            last_run_at=last_run,
            next_run_at=next_run,
        )
        self._db.add(row)
        await self._db.commit()
        await self._db.refresh(row)
        return topic_to_domain(row)

    async def save(self, topic: Topic) -> Topic:
        result = await self._db.execute(
            select(TopicORM).where(TopicORM.id == topic.id)
        )
        row = result.scalar_one()
        row.prompt = topic.prompt
        row.category_tag = topic.category_tag
        row.interval_hours = topic.interval_hours
        row.is_active = topic.is_active
        row.with_conclusions = topic.with_conclusions
        row.with_sources = topic.with_sources
        row.with_emojis = topic.with_emojis
        row.last_run_at = topic.last_run_at
        row.next_run_at = topic.next_run_at
        row.last_snapshot = topic.last_snapshot
        row.search_status = topic.search_status
        row.search_error = topic.search_error
        await self._db.commit()
        await self._db.refresh(row)
        mapped = topic_to_domain(row)
        mapped.telegram_id = topic.telegram_id
        return mapped

    async def delete(self, user_id: int, topic_id: int) -> None:
        result = await self._db.execute(
            select(TopicORM).where(
                TopicORM.id == topic_id, TopicORM.user_id == user_id
            )
        )
        row = result.scalar_one()
        await self._db.delete(row)
        await self._db.commit()

    async def list_runs(
        self, user_id: int, topic_id: int, *, limit: int = 20
    ) -> list[TopicRun]:
        owned = await self.get_for_user(user_id, topic_id)
        if owned is None:
            return []
        result = await self._db.execute(
            select(TopicRunORM)
            .where(TopicRunORM.topic_id == topic_id)
            .order_by(TopicRunORM.started_at.desc())
            .limit(limit)
        )
        return [run_to_domain(row) for row in result.scalars().all()]

    async def claim_due(self, *, now: datetime, limit: int = 20) -> list[Topic]:
        result = await self._db.execute(
            select(TopicORM)
            .options(selectinload(TopicORM.user))
            .where(
                TopicORM.is_active.is_(True),
                TopicORM.next_run_at.is_not(None),
                TopicORM.next_run_at <= now,
            )
            .order_by(TopicORM.next_run_at.asc())
            .limit(limit)
            .with_for_update(skip_locked=True)
        )
        rows = list(result.scalars().all())
        # Map telegram_id while user is still loaded (before commit/refresh).
        claimed: list[Topic] = []
        for row in rows:
            topic = topic_to_domain(row, with_telegram=True)
            pending_initial = not (row.last_snapshot or "").strip()
            row.search_status = TopicSearchStatus.RUNNING.value
            topic.search_status = TopicSearchStatus.RUNNING.value
            if pending_initial:
                row.next_run_at = None
                topic.next_run_at = None
            else:
                next_at = compute_next_run_at(row.interval_hours, from_time=now)
                row.next_run_at = next_at
                topic.next_run_at = next_at
            claimed.append(topic)
        if rows:
            await self._db.commit()
        return claimed

    async def add_run(
        self,
        *,
        topic_id: int,
        started_at: datetime,
        status: str,
        finished_at: datetime | None = None,
        raw_output: str | None = None,
        delta_summary: str | None = None,
        error: str | None = None,
    ) -> TopicRun:
        row = TopicRunORM(
            topic_id=topic_id,
            started_at=started_at,
            status=status,
            finished_at=finished_at,
            raw_output=raw_output,
            delta_summary=delta_summary,
            error=error,
        )
        self._db.add(row)
        await self._db.flush()
        await self._db.refresh(row)
        return run_to_domain(row)

    async def update_run(
        self,
        run_id: int,
        *,
        status: str,
        finished_at: datetime | None = None,
        raw_output: str | None = None,
        delta_summary: str | None = None,
        error: str | None = None,
    ) -> None:
        result = await self._db.execute(
            select(TopicRunORM).where(TopicRunORM.id == run_id)
        )
        row = result.scalar_one()
        row.status = status
        row.finished_at = finished_at
        if raw_output is not None:
            row.raw_output = raw_output
        if delta_summary is not None:
            row.delta_summary = delta_summary
        if error is not None:
            row.error = error
        await self._db.commit()

    async def rollback(self) -> None:
        await self._db.rollback()
