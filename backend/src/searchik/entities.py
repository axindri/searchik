from __future__ import annotations

from dataclasses import dataclass, field
from datetime import datetime


@dataclass
class User:
    id: int
    telegram_id: int
    username: str | None = None
    first_name: str | None = None
    last_name: str | None = None
    language_code: str | None = None
    photo_url: str | None = None
    is_premium: bool = False
    raw_user: dict = field(default_factory=dict)
    quiet_hours_enabled: bool = False
    quiet_start_minute: int = 23 * 60
    quiet_end_minute: int = 8 * 60
    created_at: datetime | None = None
    updated_at: datetime | None = None


@dataclass
class Topic:
    id: int
    user_id: int
    prompt: str
    interval_hours: int
    category_tag: str | None = None
    is_active: bool = True
    with_conclusions: bool = False
    with_sources: bool = True
    with_emojis: bool = False
    last_run_at: datetime | None = None
    next_run_at: datetime | None = None
    last_snapshot: str | None = None
    search_status: str = "idle"
    search_error: str | None = None
    created_at: datetime | None = None
    updated_at: datetime | None = None
    telegram_id: int | None = None


@dataclass
class TopicRun:
    id: int
    topic_id: int
    started_at: datetime
    status: str
    finished_at: datetime | None = None
    raw_output: str | None = None
    delta_summary: str | None = None
    error: str | None = None