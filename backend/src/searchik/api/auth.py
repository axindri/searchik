from fastapi import APIRouter, Depends, Header, HTTPException, status
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from searchik.auth.telegram import TelegramAuthError, validate_init_data
from searchik.config import get_settings
from searchik.db import get_db
from searchik.models import User
from searchik.schemas import TelegramAuthRequest, UserOut

router = APIRouter(prefix="/api", tags=["auth"])


async def upsert_user_from_init_data(
    init_data: str,
    db: AsyncSession,
) -> User:
    settings = get_settings()
    try:
        parsed = validate_init_data(init_data, settings.bot_token)
    except TelegramAuthError as exc:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail=str(exc),
        ) from exc

    tg_user = parsed["user"]
    telegram_id = int(tg_user["id"])

    result = await db.execute(select(User).where(User.telegram_id == telegram_id))
    user = result.scalar_one_or_none()
    if user is None:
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
    return user


@router.post("/auth/telegram", response_model=UserOut)
async def auth_telegram(
    body: TelegramAuthRequest,
    db: AsyncSession = Depends(get_db),
) -> UserOut:
    user = await upsert_user_from_init_data(body.init_data, db)
    return UserOut.model_validate(user)


@router.get("/me", response_model=UserOut)
async def me(
    db: AsyncSession = Depends(get_db),
    x_telegram_init_data: str | None = Header(default=None, alias="X-Telegram-Init-Data"),
) -> UserOut:
    if not x_telegram_init_data:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="X-Telegram-Init-Data header is required",
        )
    user = await upsert_user_from_init_data(x_telegram_init_data, db)
    return UserOut.model_validate(user)
