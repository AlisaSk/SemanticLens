from collections.abc import Callable, Sequence

from app.modules.topics.application.discover_topics import TopicModelRegistry
from app.modules.topics.domain.entities import TOPIC_MODEL_INFOS, TopicModelKind
from app.modules.topics.domain.ports import TopicModel
from app.modules.topics.infrastructure.models.mock_topic_model import MockTopicModel

# Register every implemented model here; this is the only place that knows the concrete classes.
# Models that are in TopicModelKind but not here show up as "coming soon" in the UI.
TOPIC_MODEL_FACTORIES: dict[TopicModelKind, Callable[[], TopicModel]] = {
    TopicModelKind.MOCK: MockTopicModel,
}


def _create_model(kind: TopicModelKind) -> TopicModel:
    factory = TOPIC_MODEL_FACTORIES.get(kind)
    if factory is None:
        raise ValueError(f"Topic model '{kind}' is not implemented yet")
    return factory()


def build_topic_registry(
    default_kind: TopicModelKind, enabled_kinds: Sequence[TopicModelKind]
) -> TopicModelRegistry:
    models = {kind: _create_model(kind) for kind in enabled_kinds}
    return TopicModelRegistry(default_kind, models, TOPIC_MODEL_INFOS)
