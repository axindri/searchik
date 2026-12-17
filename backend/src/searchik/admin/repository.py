from __future__ import annotations

from dataclasses import dataclass

from sqlalchemy import case, func, or_, select
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload

from searchik.auth.models import User as UserORM
from searchik.topics.models import Topic as TopicORM


def _user_list_filter(q: str | None):
    if not q or not q.strip():
        return None
    text = q.strip()
    needle = f"%{text}%"
    parts = [
        UserORM.username.ilike(needle),
        UserORM.first_name.ilike(needle),
        UserORM.last_name.ilike(needle),
    ]
    if text.isdigit():
        parts.append(UserORM.telegram_id == int(text))
    return or_(*parts)


def _topic_search_filter(q: str | None):
    if not q or not q.strip():
        return None
    return TopicORM.prompt.ilike(f"%{q.strip()}%")


@dataclass(frozen=True)
class UserTopicCounts:
    total: int
    active: int


class AdminRepository:
    def __init__(self, db: AsyncSession) -> None:
        self._db = db

    async def count_users(self, q: str | None) -> int:
        stmt = select(func.count()).select_from(UserORM)
        filt = _user_list_filter(q)
        if filt is not None:
            stmt = stmt.where(filt)
        result = await self._db.execute(stmt)
        return int(result.scalar_one())

    async def list_users(
        self, *, q: str | None, offset: int, limit: int
    ) -> list[UserORM]:
        stmt = select(UserORM).order_by(UserORM.created_at.desc())
        filt = _user_list_filter(q)
        if filt is not None:
            stmt = stmt.where(filt)
        stmt = stmt.offset(offset).limit(limit)
        result = await self._db.execute(stmt)
        return list(result.scalars().all())

    async def topic_counts_for_users(self, user_ids: list[int]) -> dict[int, UserTopicCounts]:
        if not user_ids:
            return {}
        result = await self._db.execute(
            select(
                TopicORM.user_id,
                func.count(TopicORM.id),
                func.sum(case((TopicORM.is_active.is_(True), 1), else_=0)),
            )
            .where(TopicORM.user_id.in_(user_ids))
            .group_by(TopicORM.user_id)
        )
        out: dict[int, UserTopicCounts] = {}
        for user_id, total, active in result.all():
            out[int(user_id)] = UserTopicCounts(
                total=int(total),
                active=int(active or 0),
            )
        return out

    async def get_user_row(self, user_id: int) -> UserORM | None:
        result = await self._db.execute(select(UserORM).where(UserORM.id == user_id))
        return result.scalar_one_or_none()

    async def delete_user(self, user_id: int) -> bool:
        row = await self.get_user_row(user_id)
        if row is None:
            return False
        await self._db.delete(row)
        await self._db.commit()
        return True

    async def count_topics(self, *, user_id: int | None, q: str | None) -> int:
        stmt = select(func.count()).select_from(TopicORM)
        if user_id is not None:
            stmt = stmt.where(TopicORM.user_id == user_id)
        filt = _topic_search_filter(q)
        if filt is not None:
            stmt = stmt.where(filt)
        result = await self._db.execute(stmt)
        return int(result.scalar_one())

    async def list_topics(
        self, *, user_id: int | None, q: str | None, offset: int, limit: int
    ) -> list[TopicORM]:
        stmt = (
            select(TopicORM)
            .options(selectinload(TopicORM.user))
            .order_by(TopicORM.updated_at.desc())
        )
        if user_id is not None:
            stmt = stmt.where(TopicORM.user_id == user_id)
        filt = _topic_search_filter(q)
        if filt is not None:
            stmt = stmt.where(filt)
        stmt = stmt.offset(offset).limit(limit)
        result = await self._db.execute(stmt)
        return list(result.scalars().all())

    async def get_topic_row(self, topic_id: int) -> TopicORM | None:
        result = await self._db.execute(
            select(TopicORM)
            .options(selectinload(TopicORM.user))
            .where(TopicORM.id == topic_id)
        )
        return result.scalar_one_or_none()

    async def delete_topic(self, topic_id: int) -> bool:
        result = await self._db.execute(select(TopicORM).where(TopicORM.id == topic_id))
        row = result.scalar_one_or_none()
        if row is None:
            return False
        await self._db.delete(row)
        await self._db.commit()
        return True