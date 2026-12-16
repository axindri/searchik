from functools import lru_cache
from urllib.parse import quote_plus

from pydantic import computed_field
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

    yandex_api_key: str = ""
    yandex_folder_id: str = ""
    yandex_ai_endpoint: str = "https://ai.api.cloud.yandex.net"
    yandex_model: str = "aliceai-llm"
    yandex_search_region: str = "213"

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
    def yandex_model_uri(self) -> str:
        return f"gpt://{self.yandex_folder_id}/{self.yandex_model}"


@lru_cache
def get_settings() -> Settings:
    return Settings()