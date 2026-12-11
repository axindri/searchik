from pydantic import BaseModel, ConfigDict, Field


class TelegramAuthRequest(BaseModel):
    init_data: str = Field(alias="initData")

    model_config = ConfigDict(populate_by_name=True)
