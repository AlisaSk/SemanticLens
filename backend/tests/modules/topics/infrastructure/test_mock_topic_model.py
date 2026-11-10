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


@pytest.mark.parametrize(
    ("text", "label"),
    [
        ("The camera and the lighting are gorgeous", "Video Quality"),
        ("Audio is out of sync and the mic is too quiet", "Video Quality"),
        ("Way too expensive, not worth the money", "Price Discussion"),
        ("Is there a discount? The price is high", "Price Discussion"),
        ("Terrible and boring, what a waste", "Negative Reactions"),
        ("I hate it, the worst clickbait", "Negative Reactions"),
        ("Please make a tutorial, I have an idea", "Content Feedback"),
        ("Could you suggest a next video topic?", "Content Feedback"),
    ],
)
def test_comments_are_grouped_by_meaning(text: str, label: str) -> None:
    topic_map = MockTopicModel().discover(CommentBatch.from_texts([text]))

    assert topic_map.topics[0].label == label


def test_the_cluster_with_most_matching_words_wins() -> None:
    text = "The camera is nice but the audio and the lighting are better than the price"

    topic_map = MockTopicModel().discover(CommentBatch.from_texts([text]))

    assert topic_map.topics[0].label == "Video Quality"


def test_words_are_matched_case_insensitively_and_by_prefix() -> None:
    topic_map = MockTopicModel().discover(CommentBatch.from_texts(["It is PRICEY and COSTLY"]))

    assert topic_map.topics[0].label == "Price Discussion"


def test_points_of_one_topic_are_placed_near_each_other() -> None:
    batch = CommentBatch.from_texts([f"The camera is great, take {index}" for index in range(20)])

    points = MockTopicModel().discover(batch).points

    xs = [point.x for point in points]
    assert max(xs) - min(xs) < 0.7


def test_result_is_deterministic() -> None:
    assert MockTopicModel().discover(BATCH) == MockTopicModel().discover(BATCH)
