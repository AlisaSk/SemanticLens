from collections.abc import Callable, Sequence

from app.modules.topics.application.discover_topics import TopicModelRegistry
from app.modules.topics.domain.entities import TopicModelKind
from app.modules.topics.domain.ports import TopicModel
from app.modules.topics.infrastructure.models.mock_topic_model import MockTopicModel

# Register every new topic model here; this is the only place that knows the concrete classes.
MODEL_FACTORIES: dict[TopicModelKind, Callable[[], TopicModel]] = {
    TopicModelKind.MOCK: MockTopicModel,
}


def build_topic_registry(
    default_kind: TopicModelKind, enabled_kinds: Sequence[TopicModelKind]
) -> TopicModelRegistry:
    models = {kind: MODEL_FACTORIES[kind]() for kind in enabled_kinds}
    return TopicModelRegistry(default_kind, models)
