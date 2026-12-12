from __future__ import annotations

from fastapi import APIRouter, HTTPException, status

from searchik.auth import service as auth_service
from searchik.auth.constants import DEBUG_TG_USER
from searchik.auth.schemas import TelegramAuthRequest, UserOut
from searchik.auth.utils import validate_init_data
from searchik.config import Settings
from searchik.dependencies import (
    AppSettings,
    CurrentUser,
    UserRepo,
    _is_debug_init_data,
)
from searchik.exceptions import AuthError

router = APIRouter(prefix="/api", tags=["auth"])


@router.post("/auth/telegram", response_model=UserOut)
async def auth_telegram(
    body: TelegramAuthRequest,
    user_repo: UserRepo,
    settings: AppSettings,
) -> UserOut:
    try:
        user, is_new = await auth_service.authenticate_user(
            user_repo=user_repo,
            init_data=body.init_data,
            bot_token=settings.bot_token,
            debug=settings.debug,
            debug_user=DEBUG_TG_USER,
            is_debug_init_data=_is_debug_init_data,
            validate_init_data=validate_init_data,
        )
    except AuthError as exc:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail=str(exc),
        ) from exc
    payload = UserOut.model_validate(user, from_attributes=True)
    return payload.model_copy(update={"is_new": is_new})


@router.get("/me", response_model=UserOut)
async def me(user: CurrentUser) -> UserOut:
    return UserOut.model_validate(user, from_attributes=True)