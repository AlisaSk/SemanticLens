import pytest

from app.modules.comment_input.domain.entities import CommentBatch
from app.modules.topics.infrastructure.models.mock_topic_model import MockTopicModel

BATCH = CommentBatch.from_texts([f"comment number {index}" for index in range(40)])


def test_every_comment_becomes_a_point_in_row_order() -> None:
    topic_map = MockTopicModel().discover(BATCH)

    assert [point.row for point in topic_map.points] == list(range(1, 41))
    assert [point.text for point in topic_map.points] == list(BATCH.comments)


def test_points_reference_existing_topics() -> None:
    topic_map = MockTopicModel().discover(BATCH)

    topic_ids = {topic.id for topic in topic_map.topics}
    assert {point.topic_id for point in topic_map.points} <= topic_ids


def test_topic_counts_and_shares_add_up() -> None:
    topic_map = MockTopicModel().discover(BATCH)

    assert sum(topic.comment_count for topic in topic_map.topics) == 40
    assert sum(topic.share for topic in topic_map.topics) == pytest.approx(1.0)
    assert all(topic.keywords for topic in topic_map.topics)


def test_only_topics_with_comments_are_returned() -> None:
    topic_map = MockTopicModel().discover(CommentBatch.from_texts(["only one comment"]))

    assert len(topic_map.topics) == 1
    assert topic_map.topics[0].comment_count == 1


def test_result_is_deterministic() -> None:
    assert MockTopicModel().discover(BATCH) == MockTopicModel().discover(BATCH)
