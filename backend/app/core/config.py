from pydantic_settings import BaseSettings, SettingsConfigDict

from app.modules.topics.domain.entities import TopicModelKind
from app.modules.toxicity.domain.entities import ToxicityModelKind


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", extra="ignore")

    app_version: str = "0.1.0"
    cors_origins: list[str] = ["http://localhost:5173", "http://localhost:3000"]

    toxicity_default_model: ToxicityModelKind = ToxicityModelKind.MOCK
    toxicity_enabled_models: list[ToxicityModelKind] = list(ToxicityModelKind)

    topics_default_model: TopicModelKind = TopicModelKind.MOCK
    topics_enabled_models: list[TopicModelKind] = list(TopicModelKind)
