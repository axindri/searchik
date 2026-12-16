from __future__ import annotations

from datetime import datetime, timezone

from searchik.auth.quiet_hours import (
    is_within_quiet_window,
    resolve_notification_delivery,
)
from searchik.entities import User


def test_quiet_window_overnight() -> None:
    assert is_within_quiet_window(23 * 60, 8 * 60, 23 * 60) is True
    assert is_within_quiet_window(23 * 60, 8 * 60, 3 * 60) is True
    assert is_within_quiet_window(23 * 60, 8 * 60, 12 * 60) is False


def test_resolve_skip_during_quiet_hours() -> None:
    user = User(
        id=1,
        telegram_id=1,
        quiet_hours_enabled=True,
        quiet_start_minute=22 * 60,
        quiet_end_minute=7 * 60,
        quiet_hours_mode="skip",
    )
    moment = datetime(2026, 1, 1, 20, 30, tzinfo=timezone.utc)
    assert resolve_notification_delivery(user, moment) == "skip"