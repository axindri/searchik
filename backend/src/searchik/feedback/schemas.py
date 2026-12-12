from datetime import datetime

from pydantic import BaseModel, ConfigDict, Field, field_validator

from searchik.feedback.constants import FEEDBACK_MESSAGE_MAX_LENGTH


class FeedbackPresetOut(BaseModel):
    key: str
    label: str


class FeedbackCreate(BaseModel):
    topic_id: int | None = None
    is_freeform: bool = False
    preset_key: str | None = None
    message: str | None = Field(default=None, max_length=FEEDBACK_MESSAGE_MAX_LENGTH)

    @field_validator("topic_id")
    @classmethod
    def topic_id_positive(cls, value: int | None) -> int | None:
        if value is not None and value < 1:
            raise ValueError("topic_id must be positive")
        return value


class FeedbackOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    topic_id: int | None
    topic_prompt: str
    preset_key: str | None = None
    message: str | None = None
    is_freeform: bool
    created_at: datetime