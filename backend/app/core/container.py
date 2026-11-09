from dataclasses import dataclass

from app.core.config import Settings
from app.modules.comment_input.infrastructure.csv_reader import CsvCommentBatchReader
from app.modules.topics.application.discover_topics import (
    DiscoverTopicsUseCase,
    TopicModelRegistry,
)
from app.modules.topics.domain.entities import TopicModelKind
from app.modules.topics.domain.ports import TopicModel
from app.modules.topics.infrastructure.registry_factory import build_topic_registry
from app.modules.toxicity.application.analyze_batch import AnalyzeBatchUseCase
from app.modules.toxicity.application.analyze_comment import AnalyzeCommentUseCase
from app.modules.toxicity.application.prediction import ToxicityModelRegistry
from app.modules.toxicity.domain.entities import ToxicityModelKind
from app.modules.toxicity.domain.ports import ToxicityModel
from app.modules.toxicity.infrastructure.registry_factory import build_toxicity_registry
from app.shared.application.list_models import ListModelsUseCase


@dataclass(frozen=True, slots=True)
class Container:
    analyze_comment: AnalyzeCommentUseCase
    analyze_batch: AnalyzeBatchUseCase
    list_toxicity_models: ListModelsUseCase[ToxicityModelKind, ToxicityModel]
    discover_topics: DiscoverTopicsUseCase
    list_topic_models: ListModelsUseCase[TopicModelKind, TopicModel]


def build_container(
    settings: Settings,
    *,
    toxicity_registry: ToxicityModelRegistry | None = None,
    topic_registry: TopicModelRegistry | None = None,
) -> Container:
    """Composition root: the only place wiring use cases to concrete implementations."""
    reader = CsvCommentBatchReader()
    toxicity_registry = toxicity_registry or build_toxicity_registry(
        settings.toxicity_default_model, settings.toxicity_enabled_models
    )
    topic_registry = topic_registry or build_topic_registry(
        settings.topics_default_model, settings.topics_enabled_models
    )
    return Container(
        analyze_comment=AnalyzeCommentUseCase(toxicity_registry),
        analyze_batch=AnalyzeBatchUseCase(toxicity_registry, reader),
        list_toxicity_models=ListModelsUseCase(toxicity_registry),
        discover_topics=DiscoverTopicsUseCase(topic_registry, reader),
        list_topic_models=ListModelsUseCase(topic_registry),
    )
