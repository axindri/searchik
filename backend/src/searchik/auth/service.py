from __future__ import annotations

from searchik.auth.schemas import UserNotificationSettingsUpdate
from searchik.entities import User
from searchik.exceptions import AuthError, NotFoundError
from searchik.topics.ports import UserRepository


async def authenticate_user(
    *,
    user_repo: UserRepository,
    init_data: str,
    bot_token: str,
    debug: bool,
    debug_user: dict,
    is_debug_init_data,
    validate_init_data,
) -> tuple[User, bool]:
    if debug and is_debug_init_data(init_data):
        return await user_repo.upsert_from_telegram(debug_user)

    try:
        parsed = validate_init_data(init_data, bot_token)
    except Exception as exc:
        raise AuthError(str(exc)) from exc

    return await user_repo.upsert_from_telegram(parsed["user"])


async def update_notification_settings(
    *,
    user_repo: UserRepository,
    user: User,
    body: UserNotificationSettingsUpdate,
) -> User:
    payload = body.model_dump(exclude_unset=True)
    start_minute = (
        int(payload["quiet_hours_start"]) * 60
        if "quiet_hours_start" in payload
        else None
    )
    end_minute = (
        int(payload["quiet_hours_end"]) * 60 if "quiet_hours_end" in payload else None
    )
    updated = await user_repo.update_notification_settings(
        user.id,
        quiet_hours_enabled=payload.get("quiet_hours_enabled"),
        quiet_start_minute=start_minute,
        quiet_end_minute=end_minute,
        quiet_hours_mode=payload.get("quiet_hours_mode"),
    )
    if updated is None:
        raise NotFoundError("User not found")
    return updated
