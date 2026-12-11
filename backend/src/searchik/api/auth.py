from fastapi import APIRouter, Depends, Header, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession

from searchik.core.settings import get_settings
from searchik.db import get_db
from searchik.debug_user import DEBUG_TG_USER
from searchik.schemas import TelegramAuthRequest, UserOut
from searchik.services.users import (
    upsert_user_from_init_data,
    upsert_user_from_tg_payload,
)

router = APIRouter(prefix="/api", tags=["auth"])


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
