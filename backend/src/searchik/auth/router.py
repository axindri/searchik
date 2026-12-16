from __future__ import annotations

from fastapi import APIRouter, HTTPException, status

from searchik.auth import service as auth_service
from searchik.auth.constants import DEBUG_TG_USER
from searchik.auth.mappers import user_to_out
from searchik.auth.schemas import TelegramAuthRequest, UserNotificationSettingsUpdate, UserOut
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
    return user_to_out(user, is_new=is_new)


@router.get("/me", response_model=UserOut)
async def me(user: CurrentUser) -> UserOut:
    return user_to_out(user)


@router.patch("/me/notification-settings", response_model=UserOut)
async def patch_notification_settings(
    body: UserNotificationSettingsUpdate,
    user: CurrentUser,
    user_repo: UserRepo,
) -> UserOut:
    updated = await auth_service.update_notification_settings(
        user_repo=user_repo,
        user=user,
        body=body,
    )
    return user_to_out(updated)