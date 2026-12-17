from datetime import datetime

from pydantic import BaseModel, ConfigDict, Field

from searchik.topics.schemas import TopicOut, TopicUpdate


class AdminUserOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    telegram_id: int
    username: str | None = None
    first_name: str | None = None
    last_name: str | None = None
    photo_url: str | None = None
    is_premium: bool = False
    quiet_hours_enabled: bool = False
    created_at: datetime | None = None
    updated_at: datetime | None = None
    topic_count: int = 0
    active_topic_count: int = 0


class AdminUserListOut(BaseModel):
    items: list[AdminUserOut]
    total: int


class AdminTopicOut(TopicOut):
    user_id: int
    user_telegram_id: int
    user_username: str | None = None
    user_first_name: str | None = None
    user_last_name: str | None = None


class AdminTopicListOut(BaseModel):
    items: list[AdminTopicOut]
    total: int


class AdminUserListQuery(BaseModel):
    q: str | None = Field(default=None, max_length=120)
    offset: int = Field(default=0, ge=0)
    limit: int = Field(default=30, ge=1, le=100)


class AdminTopicListQuery(BaseModel):
    user_id: int | None = Field(default=None, ge=1)
    q: str | None = Field(default=None, max_length=120)
    offset: int = Field(default=0, ge=0)
    limit: int = Field(default=30, ge=1, le=100)


class AdminTopicUpdate(TopicUpdate):
    pass