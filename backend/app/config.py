from functools import lru_cache
from pydantic_settings import BaseSettings, SettingsConfigDict

class Settings(BaseSettings):
    env: str = "development"
    cors_origins: str = "http://127.0.0.1:5173,http://localhost:5173"
    llm_base_url: str | None = None
    llm_api_key: str | None = None
    llm_model: str | None = None
    market_api_url: str | None = None
    market_api_key: str | None = None
    database_path: str = "./agrisakhi.db"

    model_config = SettingsConfigDict(env_prefix="AGRISAKHI_", env_file=".env", extra="ignore")

    @property
    def cors(self) -> list[str]:
        return [item.strip() for item in self.cors_origins.split(",") if item.strip()]

    @property
    def llm_enabled(self) -> bool:
        return bool(self.llm_base_url and self.llm_api_key and self.llm_model)

@lru_cache
def get_settings() -> Settings:
    return Settings()
