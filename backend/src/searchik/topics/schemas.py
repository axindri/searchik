from datetime import datetime

from pydantic import BaseModel, ConfigDict, Field

from searchik.topics.constants import (
    MAX_TOPIC_INTERVAL_HOURS,
    MAX_TOPIC_PROMPT_LENGTH,
    MIN_TOPIC_INTERVAL_HOURS,
    MIN_TOPIC_PROMPT_LENGTH,
)


class TopicCreate(BaseModel):
    prompt: str = Field(
        min_length=MIN_TOPIC_PROMPT_LENGTH,
        max_length=MAX_TOPIC_PROMPT_LENGTH,
    )
    interval_hours: int = Field(
        default=24,
        ge=MIN_TOPIC_INTERVAL_HOURS,
        le=MAX_TOPIC_INTERVAL_HOURS,
    )
    with_conclusions: bool = False
    with_sources: bool = True
    with_emojis: bool = False
    category_tag: str | None = Field(default=None, max_length=32)


class TopicUpdate(BaseModel):
    prompt: str | None = Field(
        default=None,
        min_length=MIN_TOPIC_PROMPT_LENGTH,
        max_length=MAX_TOPIC_PROMPT_LENGTH,
    )
    interval_hours: int | None = Field(
        default=None,
        ge=MIN_TOPIC_INTERVAL_HOURS,
        le=MAX_TOPIC_INTERVAL_HOURS,
    )
    is_active: bool | None = None
    with_conclusions: bool | None = None
    with_sources: bool | None = None
    with_emojis: bool | None = None
    category_tag: str | None = Field(default=None, max_length=32)


class TopicOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    prompt: str
    category_tag: str | None = None
    interval_hours: int
    is_active: bool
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