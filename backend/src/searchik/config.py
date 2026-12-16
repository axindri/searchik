from functools import lru_cache
from urllib.parse import quote_plus

from pydantic import AliasChoices, Field, computed_field
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", extra="ignore")

    bot_token: str = "debug-token"
    bot_username: str = "searc4ik_bot"
    debug: bool = False

    postgres_user: str = "searchik"
    postgres_password: str = "searchik"
    postgres_db: str = "searchik"
    postgres_host: str = "postgres"
    postgres_port: int = 5432

    llm_api_key: str = Field(
        default="",
        validation_alias=AliasChoices("LLM_API_KEY", "YANDEX_API_KEY"),
    )
    llm_base_url: str = Field(
        default="https://api.timeweb.ai/v1",
        validation_alias=AliasChoices("LLM_BASE_URL", "YANDEX_AI_ENDPOINT"),
    )
    llm_model: str = Field(
        default="zai/glm-4.7-flashx",
        validation_alias=AliasChoices("LLM_MODEL", "YANDEX_MODEL"),
    )
    """Optional region code for web_search user_location (e.g. 213). Empty = omit."""
    llm_search_region: str = Field(
        default="",
        validation_alias=AliasChoices("LLM_SEARCH_REGION", "YANDEX_SEARCH_REGION"),
    )

    worker_tick_seconds: int = 60

    """Comma-separated Telegram user IDs: admins (run-now) + analytics digest recipients."""
    admin_telegram_ids: str = ""
    admin_bot_token: str = ""
    analytics_interval_minutes: int = 5

    @computed_field  # type: ignore[prop-decorator]
    @property
    def analytics_bot_token(self) -> str:
        return self.admin_bot_token.strip()

    @computed_field  # type: ignore[prop-decorator]
    @property
    def database_url(self) -> str:
        user = quote_plus(self.postgres_user)
        password = quote_plus(self.postgres_password)
        return (
            f"postgresql+asyncpg://{user}:{password}"
            f"@{self.postgres_host}:{self.postgres_port}/{self.postgres_db}"
        )

    @computed_field  # type: ignore[prop-decorator]
    @property
    def llm_openai_base_url(self) -> str:
        base = self.llm_base_url.rstrip("/")
        if base.endswith("/v1"):
            return base
        return f"{base}/v1"


@lru_cache
def get_settings() -> Settings:
    return Settings()