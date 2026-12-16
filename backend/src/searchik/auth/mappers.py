from __future__ import annotations

from searchik.auth.models import User as UserORM
from searchik.auth.schemas import UserOut
from searchik.entities import User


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
        quiet_hours_enabled=bool(getattr(row, "quiet_hours_enabled", False)),
        quiet_start_minute=int(getattr(row, "quiet_start_minute", 23 * 60)),
        quiet_end_minute=int(getattr(row, "quiet_end_minute", 8 * 60)),
        quiet_hours_mode=str(getattr(row, "quiet_hours_mode", "silent") or "silent"),
        created_at=row.created_at,
        updated_at=row.updated_at,
    )


def user_to_out(user: User, *, is_new: bool = False) -> UserOut:
    mode = user.quiet_hours_mode if user.quiet_hours_mode in ("silent", "skip") else "silent"
    return UserOut(
        telegram_id=user.telegram_id,
        username=user.username,
        first_name=user.first_name,
        last_name=user.last_name,
        language_code=user.language_code,
        photo_url=user.photo_url,
        is_premium=user.is_premium,
        raw_user=user.raw_user,
        quiet_hours_enabled=user.quiet_hours_enabled,
        quiet_hours_start=user.quiet_start_minute // 60,
        quiet_hours_end=user.quiet_end_minute // 60,
        quiet_hours_mode=mode,
        created_at=user.created_at,
        updated_at=user.updated_at,
        is_new=is_new,
    )