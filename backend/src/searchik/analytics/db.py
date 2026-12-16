from sqlalchemy import MetaData
from sqlalchemy.orm import DeclarativeBase

from searchik.database import POSTGRES_INDEXES_NAMING_CONVENTION

ANALYTICS_SCHEMA = "analytics"


class AnalyticsBase(DeclarativeBase):
    metadata = MetaData(
        naming_convention=POSTGRES_INDEXES_NAMING_CONVENTION,
        schema=ANALYTICS_SCHEMA,
    )