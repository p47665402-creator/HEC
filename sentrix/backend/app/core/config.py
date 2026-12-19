from pathlib import Path

from pydantic_settings import BaseSettings, SettingsConfigDict

ENV_FILE = Path(__file__).resolve().parents[3] / ".env"


class Settings(BaseSettings):
    environment: str = "development"
    database_url: str = "postgresql+psycopg://sentrix@127.0.0.1:5432/sentrix"
    secret_key: str = ""
    jwt_secret_key: str = ""
    frontend_url: str = "http://127.0.0.1:5173"
    backend_url: str = "http://127.0.0.1:8000"
    cors_origins: str = "http://127.0.0.1:5173"
    session_cookie_name: str = "sentrix_session"
    session_cookie_secure: bool = False
    session_ttl_hours: int = 168

    model_config = SettingsConfigDict(env_file=ENV_FILE, extra="ignore")

    @property
    def cors_origin_list(self) -> list[str]:
        return [origin.strip() for origin in self.cors_origins.split(",") if origin.strip()]


settings = Settings()
