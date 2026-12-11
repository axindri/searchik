from fastapi import APIRouter, Depends, Header, HTTPException, status
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from searchik.auth.telegram import TelegramAuthError, validate_init_data
from searchik.config import get_settings
from searchik.db import get_db
from searchik.debug_user import DEBUG_TG_USER, DEBUG_TELEGRAM_ID
from searchik.models import User
from searchik.schemas import TelegramAuthRequest, UserOut

router = APIRouter(prefix="/api", tags=["auth"])


async def upsert_user_from_tg_payload(
    tg_user: dict,
    db: AsyncSession,
) -> User:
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


async def upsert_user_from_init_data(
    init_data: str,
    db: AsyncSession,
) -> User:
    settings = get_settings()
    if settings.debug and init_data.strip().lower() in {"", "debug"}:
        return await upsert_user_from_tg_payload(DEBUG_TG_USER, db)

    try:
        parsed = validate_init_data(init_data, settings.bot_token)
    except TelegramAuthError as exc:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail=str(exc),
        ) from exc

    return await upsert_user_from_tg_payload(parsed["user"], db)


def require_debug() -> None:
    if not get_settings().debug:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Debug auth is disabled",
        )


@router.get("/debug")
async def debug_status() -> dict[str, bool | int | str]:
    settings = get_settings()
    return {
        "enabled": settings.debug,
        "telegram_id": DEBUG_TELEGRAM_ID,
        "username": DEBUG_TG_USER["username"],
    }


@router.post("/auth/debug", response_model=UserOut)
async def auth_debug(db: AsyncSession = Depends(get_db)) -> UserOut:
    require_debug()
    user = await upsert_user_from_tg_payload(DEBUG_TG_USER, db)
    return UserOut.model_validate(user)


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
    x_telegram_init_data: str | None = Header(
        default=None, alias="X-Telegram-Init-Data"
    ),
) -> UserOut:
    settings = get_settings()
    if not x_telegram_init_data:
        if settings.debug:
            user = await upsert_user_from_tg_payload(DEBUG_TG_USER, db)
            return UserOut.model_validate(user)
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="X-Telegram-Init-Data header is required",
        )
    user = await upsert_user_from_init_data(x_telegram_init_data, db)
    return UserOut.model_validate(user)
