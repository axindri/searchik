from __future__ import annotations

from searchik.auth.models import User as UserORM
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
        created_at=row.created_at,
        updated_at=row.updated_at,
    )