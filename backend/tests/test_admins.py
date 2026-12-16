from unittest.mock import patch

from searchik.auth.admins import is_admin_telegram, require_admin_user, resolve_admin_telegram_ids
from searchik.auth.mappers import user_to_out
from searchik.config import Settings
from searchik.entities import User
from searchik.exceptions import ForbiddenError


def test_resolve_admin_telegram_ids_parses_list() -> None:
    settings = Settings(admin_telegram_ids="200, 300;400")
    assert resolve_admin_telegram_ids(settings) == frozenset({200, 300, 400})
    assert is_admin_telegram(200, settings)
    assert not is_admin_telegram(999, settings)


def test_user_out_is_admin_flag() -> None:
    user = User(id=1, telegram_id=452369170)
    with patch("searchik.auth.mappers.is_admin_user", return_value=True):
        out = user_to_out(user)
    assert out.is_admin is True


def test_debug_user_can_manual_check_when_debug_enabled() -> None:
    from searchik.auth.admins import can_manual_topic_check, is_debug_user

    settings = Settings(debug=True)
    user = User(id=1, telegram_id=1, username="debug_user")
    assert is_debug_user(user, settings)
    assert can_manual_topic_check(user, settings)
    prod = Settings(debug=False)
    assert not can_manual_topic_check(user, prod)


def test_require_admin_user_raises_for_non_admin() -> None:
    user = User(id=1, telegram_id=1)
    with patch(
        "searchik.auth.admins.resolve_admin_telegram_ids",
        return_value=frozenset({99}),
    ):
        try:
            require_admin_user(user)
        except ForbiddenError as exc:
            assert "admin" in str(exc).lower()
        else:
            raise AssertionError("expected ForbiddenError")