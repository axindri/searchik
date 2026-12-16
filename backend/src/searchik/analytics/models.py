from datetime import datetime

from sqlalchemy import DateTime, Integer, func
from sqlalchemy.orm import Mapped, mapped_column

from searchik.analytics.db import AnalyticsBase


class AdminAnalyticsState(AnalyticsBase):
    """Singleton cursor for the admin analytics worker."""

    __tablename__ = "admin_state"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, default=1)
    last_report_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        server_default=func.now(),
        nullable=False,
    )
    last_notified_feedback_id: Mapped[int] = mapped_column(
        Integer, nullable=False, server_default="0"
    )