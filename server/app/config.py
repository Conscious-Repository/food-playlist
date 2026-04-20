"""Food Playlist — FastAPI Backend"""
import os
from pydantic_settings import BaseSettings


class Settings(BaseSettings):
    app_name: str = "Food Playlist"
    debug: bool = True

    # Database
    database_url: str = os.getenv("DATABASE_URL", "sqlite+aiosqlite:///./food_playlist.db")

    # Auth
    secret_key: str = os.getenv("SECRET_KEY", "dev-secret-change-in-production-12345")
    algorithm: str = "HS256"
    access_token_expire_minutes: int = 60 * 24 * 7  # 1 week

    # Stripe
    stripe_secret_key: str = os.getenv("STRIPE_SECRET_KEY", "")
    stripe_publishable_key: str = os.getenv("STRIPE_PUBLISHABLE_KEY", "")
    stripe_webhook_secret: str = os.getenv("STRIPE_WEBHOOK_SECRET", "")
    platform_commission_percent: float = 12.0

    # Agent
    agent_token: str = os.getenv("AGENT_TOKEN", "dev-agent-token")

    class Config:
        env_file = ".env"
        extra = "ignore"


settings = Settings()
