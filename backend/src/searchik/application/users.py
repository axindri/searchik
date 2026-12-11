from __future__ import annotations

from searchik.domain.entities import User
from searchik.domain.errors import AuthError
from searchik.ports.repositories import UserRepository


class InitDataValidator:
    """Port-like callable for Telegram initData validation (kept free of HTTP)."""

    def __call__(self, init_data: str, bot_token: str) -> dict:
        raise NotImplementedError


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
