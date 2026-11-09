import pytest

from app.modules.comment_input.domain.entities import CommentBatch
from app.modules.comment_input.domain.errors import MissingColumnError
from app.modules.comment_input.infrastructure.csv_reader import CsvCommentBatchReader
from app.modules.topics.application.discover_topics import DiscoverTopicsUseCase
from app.modules.topics.domain.entities import (
    NoUsableTopicsError,
    TopicMap,
    TopicModelKind,
)
from app.modules.topics.domain.ports import TopicModel
from app.modules.topics.infrastructure.models.mock_topic_model import MockTopicModel
from app.shared.domain.errors import AnalysisFailedError
from app.shared.domain.strategy import StrategyRegistry


class EmptyTopicModel:
    def discover(self, batch: CommentBatch) -> TopicMap:
        return TopicMap(topics=(), points=())


class FailingTopicModel:
    def discover(self, batch: CommentBatch) -> TopicMap:
        raise RuntimeError("clustering crashed")


def build_use_case(model: TopicModel) -> DiscoverTopicsUseCase:
    registry: StrategyRegistry[TopicModelKind, TopicModel] = StrategyRegistry(
        TopicModelKind.MOCK, {TopicModelKind.MOCK: model}
    )
    return DiscoverTopicsUseCase(registry, CsvCommentBatchReader())


def test_validates_the_file_with_the_same_rules_as_batch_analysis() -> None:
    with pytest.raises(MissingColumnError):
        build_use_case(MockTopicModel()).execute(b"text\nhello\n")


def test_returns_model_kind_and_topic_map() -> None:
    result = build_use_case(MockTopicModel()).execute(b"comment_text\nnice camera\ntoo pricey\n")

    assert result.model == TopicModelKind.MOCK
    assert len(result.topic_map.points) == 2


def test_unusable_model_output_is_reported_to_the_user() -> None:
    with pytest.raises(NoUsableTopicsError):
        build_use_case(EmptyTopicModel()).execute(b"comment_text\nhello\n")


def test_model_crash_becomes_analysis_failed() -> None:
    with pytest.raises(AnalysisFailedError):
        build_use_case(FailingTopicModel()).execute(b"comment_text\nhello\n")
