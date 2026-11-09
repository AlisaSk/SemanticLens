import pytest

from app.modules.topics.domain.entities import NoUsableTopicsError, Topic, TopicMap, TopicPoint
from app.shared.domain.errors import ErrorCode

TOPIC = Topic(id=0, label="Video Quality", keywords=("camera",), comment_count=1, share=1.0)
POINT = TopicPoint(row=1, text="great camera", topic_id=0, x=0.1, y=0.2)


def test_topic_map_keeps_topics_and_points() -> None:
    topic_map = TopicMap(topics=(TOPIC,), points=(POINT,))

    assert topic_map.topics == (TOPIC,)
    assert topic_map.points == (POINT,)


@pytest.mark.parametrize(
    ("topics", "points"),
    [((), (POINT,)), ((TOPIC,), ()), ((), ())],
)
def test_topic_map_without_topics_or_points_is_unusable(
    topics: tuple[Topic, ...], points: tuple[TopicPoint, ...]
) -> None:
    with pytest.raises(NoUsableTopicsError) as error:
        TopicMap(topics=topics, points=points)

    assert error.value.code == ErrorCode.NO_USABLE_TOPICS
