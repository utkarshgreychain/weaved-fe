from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    """Application settings loaded from environment variables."""

    allowed_origins: list[str] = ["http://localhost:3000"]
    environment: str = "development"
    debug: bool = False
    app_version: str = "0.1.0"
    supabase_url: str = ""
    supabase_key: str = ""
    supabase_jwt_secret: str = ""

    model_config = SettingsConfigDict(env_file=".env", extra="ignore")


settings = Settings()
