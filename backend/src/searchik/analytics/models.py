from datetime import datetime

from sqlalchemy import DateTime, Integer, func
from sqlalchemy.orm import Mapped, mapped_column

from searchik.database import Base


class AdminAnalyticsState(Base):
    """Singleton cursor for the last successful admin report."""

    __tablename__ = "admin_analytics_state"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, default=1)
    last_report_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        server_default=func.now(),
        nullable=False,
    )
    last_notified_feedback_id: Mapped[int] = mapped_column(
        Integer, nullable=False, server_default="0"
    )