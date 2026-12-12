from __future__ import annotations

from collections.abc import Callable
from typing import Annotated

from fastapi import Depends, Header, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession

from searchik.auth import service as auth_service
from searchik.auth.constants import DEBUG_TG_USER, DebugInitData
from searchik.auth.repository import SqlAlchemyUserRepository
from searchik.auth.utils import validate_init_data
from searchik.clock import SystemClock
from searchik.config import Settings, get_settings
from searchik.database import get_db
from searchik.entities import User
from searchik.exceptions import AuthError
from searchik.telegram import message_found, message_update, message_watching
from searchik.telegram.notifier import TelegramNotifier
from searchik.topics.ports import Clock, NotifierPort, SearchPort, TopicRepository
from searchik.topics.repository import SqlAlchemyTopicRepository
from searchik.yandex import YandexSearchAdapter


def _is_debug_init_data(init_data: str) -> bool:
    normalized = init_data.strip().lower()
    return normalized in {item.value for item in DebugInitData}


async def get_user_repo(
    db: Annotated[AsyncSession, Depends(get_db)],
) -> SqlAlchemyUserRepository:
    return SqlAlchemyUserRepository(db)


async def get_topic_repo(
    db: Annotated[AsyncSession, Depends(get_db)],
) -> SqlAlchemyTopicRepository:
    return SqlAlchemyTopicRepository(db)


def get_settings_dep() -> Settings:
    return get_settings()


def get_clock() -> Clock:
    return SystemClock()


def get_notifier(
    settings: Annotated[Settings, Depends(get_settings_dep)],
) -> NotifierPort:
    return TelegramNotifier(settings.bot_token)


def get_search(
    settings: Annotated[Settings, Depends(get_settings_dep)],
) -> SearchPort:
    return YandexSearchAdapter(settings)


def get_format_watching() -> Callable[[str], str]:
    return message_watching


def get_format_found() -> Callable[[str, str], str]:
    return message_found


def get_format_update() -> Callable[[str, str], str]:
    return message_update


async def get_current_user(
    user_repo: Annotated[SqlAlchemyUserRepository, Depends(get_user_repo)],
    settings: Annotated[Settings, Depends(get_settings_dep)],
    x_telegram_init_data: Annotated[
        str | None, Header(alias="X-Telegram-Init-Data")
    ] = None,
) -> User:
    if not x_telegram_init_data:
        if settings.debug:
            user, _ = await user_repo.upsert_from_telegram(DEBUG_TG_USER)
            return user
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="X-Telegram-Init-Data header is required",
        )
    try:
        user, _ = await auth_service.authenticate_user(
            user_repo=user_repo,
            init_data=x_telegram_init_data,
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
    return user


CurrentUser = Annotated[User, Depends(get_current_user)]
TopicRepo = Annotated[SqlAlchemyTopicRepository, Depends(get_topic_repo)]
UserRepo = Annotated[SqlAlchemyUserRepository, Depends(get_user_repo)]
AppSettings = Annotated[Settings, Depends(get_settings_dep)]
AppClock = Annotated[Clock, Depends(get_clock)]
AppSearch = Annotated[SearchPort, Depends(get_search)]
AppNotifier = Annotated[NotifierPort, Depends(get_notifier)]
FormatFoundFn = Annotated[Callable[[str, str], str], Depends(get_format_found)]
FormatUpdateFn = Annotated[Callable[[str, str], str], Depends(get_format_update)]