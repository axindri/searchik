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

SessionLocal = SessionFactory


async def get_db() -> AsyncGenerator[AsyncSession, None]:
    async with SessionFactory() as session:
        yield session


async def init_db() -> None:
    from searchik.analytics.db import ANALYTICS_SCHEMA, AnalyticsBase
    from searchik.analytics.models import AdminAnalyticsState  # noqa: F401
    from searchik.auth.models import User  # noqa: F401
    from searchik.feedback.models import Feedback  # noqa: F401
    from searchik.topics.models import Topic, TopicRun  # noqa: F401

    async with engine.begin() as conn:
        await conn.execute(text(f"CREATE SCHEMA IF NOT EXISTS {ANALYTICS_SCHEMA}"))
        await conn.run_sync(Base.metadata.create_all)
        await conn.run_sync(AnalyticsBase.metadata.create_all)