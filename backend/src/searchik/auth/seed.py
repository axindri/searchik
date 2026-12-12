from __future__ import annotations

from searchik.auth.constants import DEBUG_TG_USER
from searchik.auth.repository import SqlAlchemyUserRepository
from searchik.config import get_settings
from searchik.database import SessionLocal
from searchik.logging import get_logger

logger = get_logger(__name__)


async def ensure_debug_user() -> None:
    """Create the local debug Telegram user when DEBUG=true (idempotent upsert)."""
    settings = get_settings()
    if not settings.debug:
        return

    async with SessionLocal() as db:
        repo = SqlAlchemyUserRepository(db)
        user, created = await repo.upsert_from_telegram(DEBUG_TG_USER)
        action = "created" if created else "exists"
        logger.info(
            "Debug user seed %s: telegram_id=%s user_id=%s username=%s",
            action,
            user.telegram_id,
            user.id,
            user.username,
        )