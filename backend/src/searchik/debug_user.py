"""Fixed test user used when DEBUG=true (local browser testing)."""

DEBUG_TELEGRAM_ID = 1

DEBUG_TG_USER: dict = {
    "id": DEBUG_TELEGRAM_ID,
    "username": "debug_user",
    "first_name": "Debug",
    "last_name": "User",
    "language_code": "ru",
    "is_premium": True,
    "photo_url": None,
}
