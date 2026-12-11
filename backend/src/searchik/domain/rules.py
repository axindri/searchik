from __future__ import annotations

from datetime import datetime, timedelta

from searchik.domain.enums import MAX_TOPIC_INTERVAL_HOURS, MIN_TOPIC_INTERVAL_HOURS
from searchik.domain.errors import ValidationError


def validate_interval_hours(interval_hours: int) -> int:
    value = int(interval_hours)
    if not (MIN_TOPIC_INTERVAL_HOURS <= value <= MAX_TOPIC_INTERVAL_HOURS):
        raise ValidationError(
            f"interval_hours must be between "
            f"{MIN_TOPIC_INTERVAL_HOURS} and {MAX_TOPIC_INTERVAL_HOURS}"
        )
    return value


def compute_next_run_at(
    interval_hours: int,
    *,
    from_time: datetime,
) -> datetime:
    return from_time + timedelta(hours=int(interval_hours))
