from __future__ import annotations

from fastapi import APIRouter, Depends, HTTPException, status

from searchik.adapters.fastapi.deps import (
    _is_debug_init_data,
    get_current_user,
    get_settings_dep,
    get_user_repo,
)
from searchik.application import users as users_uc
from searchik.auth.telegram import validate_init_data
from searchik.core.settings import Settings
from searchik.debug_user import DEBUG_TG_USER
from searchik.domain.entities import User
from searchik.domain.errors import AuthError
from searchik.ports.repositories import UserRepository
from searchik.schemas import TelegramAuthRequest, UserOut

router = APIRouter(prefix="/api", tags=["auth"])


@router.post("/auth/telegram", response_model=UserOut)
async def auth_telegram(
    body: TelegramAuthRequest,
    user_repo: UserRepository = Depends(get_user_repo),
    settings: Settings = Depends(get_settings_dep),
) -> UserOut:
    try:
        user, is_new = await users_uc.authenticate_user(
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
async def me(user: User = Depends(get_current_user)) -> UserOut:
    return UserOut.model_validate(user, from_attributes=True)
