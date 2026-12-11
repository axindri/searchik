from fastapi import HTTPException, status
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from searchik.auth.telegram import TelegramAuthError, validate_init_data
from searchik.core.enums import DebugInitData
from searchik.core.settings import get_settings
from searchik.debug_user import DEBUG_TG_USER
from searchik.models import User


def _is_debug_init_data(init_data: str) -> bool:
    normalized = init_data.strip().lower()
    return normalized in {item.value for item in DebugInitData}


async def upsert_user_from_tg_payload(
    tg_user: dict,
    db: AsyncSession,
) -> tuple[User, bool]:
    telegram_id = int(tg_user["id"])

    result = await db.execute(select(User).where(User.telegram_id == telegram_id))
    user = result.scalar_one_or_none()
    is_new = user is None
    if is_new:
        user = User(telegram_id=telegram_id)
        db.add(user)

    user.username = tg_user.get("username")
    user.first_name = tg_user.get("first_name")
    user.last_name = tg_user.get("last_name")
    user.language_code = tg_user.get("language_code")
    user.photo_url = tg_user.get("photo_url")
    user.is_premium = bool(tg_user.get("is_premium", False))
    user.raw_user = tg_user

    await db.commit()
    await db.refresh(user)
    return user, is_new


async def upsert_user_from_init_data(
    init_data: str,
    db: AsyncSession,
) -> tuple[User, bool]:
    settings = get_settings()
    if settings.debug and _is_debug_init_data(init_data):
        return await upsert_user_from_tg_payload(DEBUG_TG_USER, db)

    try:
        parsed = validate_init_data(init_data, settings.bot_token)
    except TelegramAuthError as exc:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail=str(exc),
        ) from exc

    return await upsert_user_from_tg_payload(parsed["user"], db)
