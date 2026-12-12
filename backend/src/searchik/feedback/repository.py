from __future__ import annotations

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload

from searchik.feedback.models import Feedback


class SqlAlchemyFeedbackRepository:
    def __init__(self, db: AsyncSession) -> None:
        self._db = db

    async def create(
        self,
        *,
        user_id: int,
        topic_id: int | None,
        topic_prompt: str,
        preset_key: str | None,
        message: str | None,
        is_freeform: bool,
    ) -> Feedback:
        row = Feedback(
            user_id=user_id,
            topic_id=topic_id,
            topic_prompt=topic_prompt,
            preset_key=preset_key,
            message=message,
            is_freeform=is_freeform,
        )
        self._db.add(row)
        await self._db.commit()
        await self._db.refresh(row)
        return row

    async def list_after_id(self, after_id: int, *, limit: int = 20) -> list[Feedback]:
        result = await self._db.execute(
            select(Feedback)
            .options(selectinload(Feedback.user))
            .where(Feedback.id > after_id)
            .order_by(Feedback.id.asc())
            .limit(limit)
        )
        return list(result.scalars().all())