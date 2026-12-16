from collections.abc import AsyncGenerator

from sqlalchemy import MetaData, text
from sqlalchemy.ext.asyncio import AsyncSession, async_sessionmaker, create_async_engine
from sqlalchemy.orm import DeclarativeBase

from searchik.config import get_settings

POSTGRES_INDEXES_NAMING_CONVENTION = {
    "ix": "%(column_0_label)s_idx",
    "uq": "%(table_name)s_%(column_0_name)s_key",
    "ck": "%(table_name)s_%(constraint_name)s_check",
    "fk": "%(table_name)s_%(column_0_name)s_fkey",
    "pk": "%(table_name)s_pkey",
}


class Base(DeclarativeBase):
    metadata = MetaData(naming_convention=POSTGRES_INDEXES_NAMING_CONVENTION)


_settings = get_settings()
engine = create_async_engine(str(_settings.database_url), pool_pre_ping=True)
SessionFactory = async_sessionmaker(engine, expire_on_commit=False, class_=AsyncSession)

# Backwards-compatible alias used by worker and legacy imports.
SessionLocal = SessionFactory


async def get_db() -> AsyncGenerator[AsyncSession, None]:
    async with SessionFactory() as session:
        yield session


async def init_db() -> None:
    from searchik.analytics.models import AdminAnalyticsState  # noqa: F401
    from searchik.auth.models import User  # noqa: F401
    from searchik.feedback.models import Feedback  # noqa: F401
    from searchik.topics.models import Topic, TopicRun  # noqa: F401

    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)
        await conn.execute(
            text(
                "ALTER TABLE topics "
                "ADD COLUMN IF NOT EXISTS with_conclusions "
                "BOOLEAN NOT NULL DEFAULT false"
            )
        )
        await conn.execute(
            text(
                "ALTER TABLE topics "
                "ADD COLUMN IF NOT EXISTS with_sources "
                "BOOLEAN NOT NULL DEFAULT false"
            )
        )
        await conn.execute(
            text(
                "ALTER TABLE topics "
                "ADD COLUMN IF NOT EXISTS with_emojis "
                "BOOLEAN NOT NULL DEFAULT false"
            )
        )
        await conn.execute(
            text(
                "ALTER TABLE admin_analytics_state "
                "ADD COLUMN IF NOT EXISTS last_notified_feedback_id "
                "INTEGER NOT NULL DEFAULT 0"
            )
        )
        await conn.execute(
            text("ALTER TABLE feedback ALTER COLUMN topic_id DROP NOT NULL")
        )
        await conn.execute(
            text(
                "ALTER TABLE topics "
                "ADD COLUMN IF NOT EXISTS category_tag "
                "VARCHAR(32)"
            )
        )
        await conn.execute(
            text(
                "ALTER TABLE users "
                "ADD COLUMN IF NOT EXISTS quiet_hours_enabled "
                "BOOLEAN NOT NULL DEFAULT false"
            )
        )
        await conn.execute(
            text(
                "ALTER TABLE users "
                "ADD COLUMN IF NOT EXISTS quiet_start_minute "
                "INTEGER NOT NULL DEFAULT 1380"
            )
        )
        await conn.execute(
            text(
                "ALTER TABLE users "
                "ADD COLUMN IF NOT EXISTS quiet_end_minute "
                "INTEGER NOT NULL DEFAULT 480"
            )
        )
        await conn.execute(
            text(
                "ALTER TABLE users "
                "ADD COLUMN IF NOT EXISTS quiet_hours_mode "
                "VARCHAR(16) NOT NULL DEFAULT 'silent'"
            )
        )