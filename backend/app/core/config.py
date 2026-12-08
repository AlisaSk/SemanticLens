from pydantic import Field
from pydantic_settings import BaseSettings, SettingsConfigDict

from app.modules.topics.domain.entities import TopicModelKind
from app.modules.topics.infrastructure.registry_factory import TOPIC_MODEL_FACTORIES
from app.modules.toxicity.domain.entities import ToxicityModelKind
from app.modules.toxicity.infrastructure.registry_factory import TOXICITY_MODEL_FACTORIES


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", extra="ignore")

    app_version: str = "0.1.0"
    cors_origins: list[str] = ["http://localhost:5173", "http://localhost:3000"]

    toxicity_default_model: ToxicityModelKind = ToxicityModelKind.MOCK
    toxicity_enabled_models: list[ToxicityModelKind] = Field(
        default_factory=lambda: list(TOXICITY_MODEL_FACTORIES)
    )

    topics_default_model: TopicModelKind = TopicModelKind.MOCK
    topics_enabled_models: list[TopicModelKind] = Field(
        default_factory=lambda: list(TOPIC_MODEL_FACTORIES)
    )
