from __future__ import annotations

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from searchik.auth.mappers import user_to_domain
from searchik.entities import User
from searchik.auth.models import User as UserORM


class SqlAlchemyUserRepository:
    def __init__(self, db: AsyncSession) -> None:
        self._db = db

    async def upsert_from_telegram(self, tg_user: dict) -> tuple[User, bool]:
        telegram_id = int(tg_user["id"])
        result = await self._db.execute(
            select(UserORM).where(UserORM.telegram_id == telegram_id)
        )
        row = result.scalar_one_or_none()
        is_new = row is None
        if is_new:
            row = UserORM(telegram_id=telegram_id)
            self._db.add(row)

        row.username = tg_user.get("username")
        row.first_name = tg_user.get("first_name")
        row.last_name = tg_user.get("last_name")
        row.language_code = tg_user.get("language_code")
        row.photo_url = tg_user.get("photo_url")
        row.is_premium = bool(tg_user.get("is_premium", False))
        row.raw_user = tg_user

        await self._db.commit()
        await self._db.refresh(row)
        return user_to_domain(row), is_new

    async def get_by_id(self, user_id: int) -> User | None:
        result = await self._db.execute(select(UserORM).where(UserORM.id == user_id))
        row = result.scalar_one_or_none()
        return user_to_domain(row) if row else None

    async def update_notification_settings(
        self,
        user_id: int,
        *,
        quiet_hours_enabled: bool | None = None,
        quiet_start_minute: int | None = None,
        quiet_end_minute: int | None = None,
        quiet_hours_mode: str | None = None,
    ) -> User | None:
        result = await self._db.execute(select(UserORM).where(UserORM.id == user_id))
        row = result.scalar_one_or_none()
        if row is None:
            return None
        if quiet_hours_enabled is not None:
            row.quiet_hours_enabled = quiet_hours_enabled
        if quiet_start_minute is not None:
            row.quiet_start_minute = quiet_start_minute
        if quiet_end_minute is not None:
            row.quiet_end_minute = quiet_end_minute
        if quiet_hours_mode is not None:
            row.quiet_hours_mode = quiet_hours_mode
        await self._db.commit()
        await self._db.refresh(row)
        return user_to_domain(row)
