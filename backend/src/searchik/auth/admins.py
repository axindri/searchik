from __future__ import annotations

from searchik.config import Settings, get_settings
from searchik.entities import User
from searchik.exceptions import ForbiddenError


def resolve_admin_telegram_ids(settings: Settings | None = None) -> frozenset[int]:
    settings = settings or get_settings()
    ids: set[int] = set()
    for token in settings.admin_telegram_ids.replace(";", ",").split(","):
        part = token.strip()
        if not part:
            continue
        ids.add(int(part))
    return frozenset(ids)


def is_admin_telegram(telegram_id: int, settings: Settings | None = None) -> bool:
    return telegram_id in resolve_admin_telegram_ids(settings)


def is_debug_user(user: User, settings: Settings | None = None) -> bool:
    settings = settings or get_settings()
    return settings.debug and (user.username or "").lower() == "debug_user"


def is_admin_user(user: User, settings: Settings | None = None) -> bool:
    return is_admin_telegram(user.telegram_id, settings)


def can_manual_topic_check(user: User, settings: Settings | None = None) -> bool:
    return is_admin_user(user, settings) or is_debug_user(user, settings)


def require_admin_user(user: User, settings: Settings | None = None) -> None:
    if not can_manual_topic_check(user, settings):
        raise ForbiddenError("Manual check is available for admins only")


def require_admin_api(user: User, settings: Settings | None = None) -> None:
    if not can_manual_topic_check(user, settings):
        raise ForbiddenError("Admin access required")