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

    llm_api_key: str = ""
    """Timeweb Cloud AI agent access_id (search/tools in control panel)."""
    llm_agent_access_id: str = ""
    llm_model: str = "agent"
    """HTTP read timeout for a single LLM request (agent + search can be slow)."""
    llm_request_timeout_seconds: int = 240

    worker_tick_seconds: int = 60
    """Max topics processed in parallel per worker tick."""
    worker_concurrency: int = 3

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
        agent_id = self.llm_agent_access_id.strip()
        if not agent_id:
            return ""
        return (
            "https://agent.timeweb.cloud/api/v1/cloud-ai/agents"
            f"/{agent_id}/v1"
        )

    @computed_field  # type: ignore[prop-decorator]
    @property
    def llm_chat_model(self) -> str:
        return self.llm_model.strip() or "agent"


@lru_cache
def get_settings() -> Settings:
    return Settings()