"""Validate Telegram Mini App initData (HMAC-SHA256)."""

from __future__ import annotations

import hashlib
import hmac
import json
import time
from urllib.parse import parse_qsl


class TelegramAuthError(ValueError):
    pass


def validate_init_data(
    init_data: str,
    bot_token: str,
    *,
    max_age_seconds: int = 86400,
) -> dict:
    if not init_data or not init_data.strip():
        raise TelegramAuthError("initData is empty")

    pairs = dict(parse_qsl(init_data, keep_blank_values=True))
    received_hash = pairs.pop("hash", None)
    if not received_hash:
        raise TelegramAuthError("hash is missing")

    data_check_string = "\n".join(f"{k}={v}" for k, v in sorted(pairs.items()))
    secret_key = hmac.new(
        b"WebAppData",
        bot_token.encode(),
        hashlib.sha256,
    ).digest()
    calculated_hash = hmac.new(
        secret_key,
        data_check_string.encode(),
        hashlib.sha256,
    ).hexdigest()

    if not hmac.compare_digest(calculated_hash, received_hash):
        raise TelegramAuthError("invalid initData signature")

    auth_date_raw = pairs.get("auth_date")
    if auth_date_raw is None:
        raise TelegramAuthError("auth_date is missing")
    try:
        auth_date = int(auth_date_raw)
    except ValueError as exc:
        raise TelegramAuthError("auth_date is invalid") from exc

    if max_age_seconds > 0 and (time.time() - auth_date) > max_age_seconds:
        raise TelegramAuthError("initData expired")

    user_raw = pairs.get("user")
    if not user_raw:
        raise TelegramAuthError("user is missing")

    try:
        user = json.loads(user_raw)
    except json.JSONDecodeError as exc:
        raise TelegramAuthError("user JSON is invalid") from exc

    if "id" not in user:
        raise TelegramAuthError("user.id is missing")

    return {
        "user": user,
        "auth_date": auth_date,
        "query_id": pairs.get("query_id"),
        "chat_type": pairs.get("chat_type"),
        "chat_instance": pairs.get("chat_instance"),
        "start_param": pairs.get("start_param"),
    }
