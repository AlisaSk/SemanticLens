from app.modules.comment_input.domain.ports import CommentBatchReader
from app.modules.topics.domain.entities import TopicDiscoveryResult, TopicModelKind
from app.modules.topics.domain.ports import TopicModel
from app.shared.application.guarded_model_call import guarded_model_call
from app.shared.domain.strategy import StrategyRegistry

TopicModelRegistry = StrategyRegistry[TopicModelKind, TopicModel]


class DiscoverTopicsUseCase:
    def __init__(self, registry: TopicModelRegistry, reader: CommentBatchReader) -> None:
        self._registry = registry
        self._reader = reader

    def execute(
        self, csv_content: bytes, requested_model: TopicModelKind | None = None
    ) -> TopicDiscoveryResult:
        batch = self._reader.read(csv_content)
        kind, model = self._registry.resolve(requested_model)
        topic_map = guarded_model_call(lambda: model.discover(batch))
        return TopicDiscoveryResult(model=kind, topic_map=topic_map)
