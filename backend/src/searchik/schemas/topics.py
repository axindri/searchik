from datetime import datetime

from pydantic import BaseModel, ConfigDict, Field

from searchik.core.enums import TopicIntervalHours


class TopicCreate(BaseModel):
    prompt: str = Field(min_length=3, max_length=4000)
    interval_hours: TopicIntervalHours = TopicIntervalHours.HOUR_24


class TopicUpdate(BaseModel):
    prompt: str | None = Field(default=None, min_length=3, max_length=4000)
    interval_hours: TopicIntervalHours | None = None
    is_active: bool | None = None


class TopicOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    prompt: str
    interval_hours: int
    is_active: bool
    last_run_at: datetime | None = None
    next_run_at: datetime | None = None
    last_snapshot: str | None = None
    created_at: datetime | None = None
    updated_at: datetime | None = None


class TopicRunOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    topic_id: int
    started_at: datetime
    finished_at: datetime | None = None
    status: str
    raw_output: str | None = None
    delta_summary: str | None = None
    error: str | None = None
