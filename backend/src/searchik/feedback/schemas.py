from datetime import datetime

from pydantic import BaseModel, ConfigDict, Field

from searchik.feedback.constants import FEEDBACK_MESSAGE_MAX_LENGTH


class FeedbackPresetOut(BaseModel):
    key: str
    label: str


class FeedbackCreate(BaseModel):
    topic_id: int = Field(ge=1)
    is_freeform: bool = False
    preset_key: str | None = None
    message: str | None = Field(default=None, max_length=FEEDBACK_MESSAGE_MAX_LENGTH)


class FeedbackOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    topic_id: int
    topic_prompt: str
    preset_key: str | None = None
    message: str | None = None
    is_freeform: bool
    created_at: datetime