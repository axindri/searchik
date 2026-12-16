from datetime import datetime
from typing import Literal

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
    quiet_hours_enabled: bool = False
    quiet_hours_start: int = Field(default=23, ge=0, le=23)
    quiet_hours_end: int = Field(default=8, ge=0, le=23)
    quiet_hours_mode: Literal["silent", "skip"] = "silent"
    created_at: datetime | None = None
    updated_at: datetime | None = None
    is_new: bool = False


class UserNotificationSettingsUpdate(BaseModel):
    quiet_hours_enabled: bool | None = None
    quiet_hours_start: int | None = Field(default=None, ge=0, le=23)
    quiet_hours_end: int | None = Field(default=None, ge=0, le=23)
    quiet_hours_mode: Literal["silent", "skip"] | None = None