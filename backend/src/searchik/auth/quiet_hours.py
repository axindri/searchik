from __future__ import annotations

from datetime import datetime
from typing import Literal
from zoneinfo import ZoneInfo

from searchik.entities import User

# User-facing quiet hours are interpreted in this timezone (Moscow).
NOTIFICATION_TZ = ZoneInfo("Europe/Moscow")

NotificationDelivery = Literal["normal", "silent", "skip"]

DEFAULT_QUIET_START_MINUTE = 23 * 60
DEFAULT_QUIET_END_MINUTE = 8 * 60


def local_minute_of_day(moment: datetime, tz: ZoneInfo = NOTIFICATION_TZ) -> int:
    local = moment.astimezone(tz)
    return local.hour * 60 + local.minute


def is_within_quiet_window(start_minute: int, end_minute: int, current_minute: int) -> bool:
    if start_minute == end_minute:
        return False
    if start_minute < end_minute:
        return start_minute <= current_minute < end_minute
    return current_minute >= start_minute or current_minute < end_minute


def resolve_notification_delivery(user: User, moment: datetime) -> NotificationDelivery:
    if not user.quiet_hours_enabled:
        return "normal"
    minute = local_minute_of_day(moment)
    if not is_within_quiet_window(
        user.quiet_start_minute, user.quiet_end_minute, minute
    ):
        return "normal"
    if user.quiet_hours_mode == "skip":
        return "skip"
    return "silent"