from __future__ import annotations

from fastapi import Depends, Header, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession

from collections.abc import Callable

from searchik.adapters.sqlalchemy.clock import SystemClock
from searchik.adapters.sqlalchemy.topic_repository import SqlAlchemyTopicRepository
from searchik.adapters.sqlalchemy.user_repository import SqlAlchemyUserRepository
from searchik.adapters.telegram import message_found, message_update, message_watching
from searchik.adapters.telegram.notifier import TelegramNotifier
from searchik.adapters.yandex.search_adapter import YandexSearchAdapter
from searchik.application import users as users_uc
from searchik.auth.telegram import validate_init_data
from searchik.core.enums import DebugInitData
from searchik.core.settings import Settings, get_settings
from searchik.db import get_db
from searchik.debug_user import DEBUG_TG_USER
from searchik.domain.entities import User
from searchik.domain.errors import AuthError
from searchik.ports.clock import Clock
from searchik.ports.notifier import NotifierPort
from searchik.ports.repositories import TopicRepository, UserRepository
from searchik.ports.search import SearchPort


def _is_debug_init_data(init_data: str) -> bool:
    normalized = init_data.strip().lower()
    return normalized in {item.value for item in DebugInitData}


def get_clock() -> Clock:
    return SystemClock()


def get_settings_dep() -> Settings:
    return get_settings()


async def get_user_repo(
    db: AsyncSession = Depends(get_db),
) -> UserRepository:
    return SqlAlchemyUserRepository(db)


async def get_topic_repo(
    db: AsyncSession = Depends(get_db),
) -> TopicRepository:
    return SqlAlchemyTopicRepository(db)


def get_notifier(settings: Settings = Depends(get_settings_dep)) -> NotifierPort:
    return TelegramNotifier(settings.bot_token)


def get_search(settings: Settings = Depends(get_settings_dep)) -> SearchPort:
    return YandexSearchAdapter(settings)


def get_format_watching() -> Callable[[str], str]:
    return message_watching


def get_format_found() -> Callable[[str, str], str]:
    return message_found


def get_format_update() -> Callable[[str, str], str]:
    return message_update


async def get_current_user(
    user_repo: UserRepository = Depends(get_user_repo),
    settings: Settings = Depends(get_settings_dep),
    x_telegram_init_data: str | None = Header(
        default=None, alias="X-Telegram-Init-Data"
    ),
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
        user, _ = await users_uc.authenticate_user(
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
