from fastapi import Depends, Header, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession

from searchik.core.settings import get_settings
from searchik.db import get_db
from searchik.debug_user import DEBUG_TG_USER
from searchik.models import User
from searchik.services.users import (
    upsert_user_from_init_data,
    upsert_user_from_tg_payload,
)


async def get_current_user(
    db: AsyncSession = Depends(get_db),
    x_telegram_init_data: str | None = Header(
        default=None, alias="X-Telegram-Init-Data"
    ),
) -> User:
    settings = get_settings()
    if not x_telegram_init_data:
        if settings.debug:
            user, _ = await upsert_user_from_tg_payload(DEBUG_TG_USER, db)
            return user
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="X-Telegram-Init-Data header is required",
        )
    user, _ = await upsert_user_from_init_data(x_telegram_init_data, db)
    return user
