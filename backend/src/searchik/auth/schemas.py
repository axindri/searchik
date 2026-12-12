from datetime import datetime

from pydantic import BaseModel, ConfigDict, Field


class TelegramAuthRequest(BaseModel):
    init_data: str = Field(alias="initData")

    model_config = ConfigDict(populate_by_name=True)



class UserOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    telegram_id: int
    username: str | None = None
    first_name: str | None = None
    last_name: str | None = None
    language_code: str | None = None
    photo_url: str | None = None
    is_premium: bool = False
    raw_user: dict = Field(default_factory=dict)
    created_at: datetime | None = None
    updated_at: datetime | None = None
    is_new: bool = False