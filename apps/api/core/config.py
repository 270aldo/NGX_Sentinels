"""Configuration settings for NGX SENTINEL API."""

from functools import lru_cache
from typing import List

from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    """Application settings loaded from environment variables."""

    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        case_sensitive=True,
        extra="ignore",
    )

    # Environment
    ENVIRONMENT: str = "development"
    DEBUG: bool = True

    # Supabase
    SUPABASE_URL: str = ""
    SUPABASE_SERVICE_KEY: str = ""

    # Anthropic
    ANTHROPIC_API_KEY: str = ""

    # GitHub
    GITHUB_APP_ID: str = ""
    GITHUB_APP_PRIVATE_KEY: str = ""
    GITHUB_WEBHOOK_SECRET: str = ""

    # Notifications
    SLACK_WEBHOOK_URL: str = ""
    N8N_WEBHOOK_URL: str = ""

    # CORS
    CORS_ORIGINS: List[str] = [
        "http://localhost:3000",
        "http://127.0.0.1:3000",
    ]

    # Rate Limiting
    RATE_LIMIT_BASH_PER_MINUTE: int = 30
    RATE_LIMIT_WEB_SEARCH_PER_MINUTE: int = 20
    RATE_LIMIT_FILE_READS_PER_SCAN: int = 500

    # Scan Settings
    MAX_SCAN_TIMEOUT_SECONDS: int = 900  # 15 minutes
    MAX_TURNS_PER_AGENT: int = 50

    @property
    def is_production(self) -> bool:
        """Check if running in production."""
        return self.ENVIRONMENT == "production"


@lru_cache
def get_settings() -> Settings:
    """Get cached settings instance."""
    return Settings()


settings = get_settings()
