import csv
from collections import Counter

from app.modules.comment_input.infrastructure.csv_reader import CsvCommentBatchReader
from app.modules.topics.infrastructure.models.mock_topic_model import MockTopicModel
from tests.paths import TOPIC_COMMENTS_FILE


def read_expected_topics() -> list[str]:
    with TOPIC_COMMENTS_FILE.open(encoding="utf-8", newline="") as handle:
        return [row["expected_topic"] for row in csv.DictReader(handle)]


def test_mock_file_has_100_comments_in_four_equal_groups() -> None:
    expected = read_expected_topics()

    assert len(expected) == 100
    assert sorted(Counter(expected).values()) == [25, 25, 25, 25]


def test_mock_file_is_a_valid_batch() -> None:
    batch = CsvCommentBatchReader().read(TOPIC_COMMENTS_FILE.read_bytes())

    assert len(batch) == 100


def test_mock_model_reproduces_the_expected_clusters_of_the_file() -> None:
    batch = CsvCommentBatchReader().read(TOPIC_COMMENTS_FILE.read_bytes())
    topic_map = MockTopicModel().discover(batch)

    label_by_id = {topic.id: topic.label for topic in topic_map.topics}
    actual = [label_by_id[point.topic_id] for point in topic_map.points]

    mismatches = [
        (point.row, point.text, wanted, got)
        for point, wanted, got in zip(topic_map.points, read_expected_topics(), actual, strict=True)
        if wanted != got
    ]
    assert mismatches == []
    assert [topic.comment_count for topic in topic_map.topics] == [25, 25, 25, 25]
    assert [topic.share for topic in topic_map.topics] == [0.25, 0.25, 0.25, 0.25]
