from unittest.mock import patch

import pytest
from searchik.auth.admins import require_admin_api
from searchik.entities import User
from searchik.exceptions import ForbiddenError


def _user(telegram_id: int = 1) -> User:
    return User(id=1, telegram_id=telegram_id)


def test_require_admin_api_allows_configured_admin() -> None:
    with patch(
        "searchik.auth.admins.resolve_admin_telegram_ids",
        return_value=frozenset({42}),
    ):
        require_admin_api(_user(telegram_id=42))


def test_require_admin_api_blocks_stranger() -> None:
    with patch(
        "searchik.auth.admins.resolve_admin_telegram_ids",
        return_value=frozenset({42}),
    ):
        with pytest.raises(ForbiddenError):
            require_admin_api(_user(telegram_id=99))