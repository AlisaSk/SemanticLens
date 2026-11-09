import hashlib
from dataclasses import dataclass

from app.modules.comment_input.domain.entities import CommentBatch
from app.modules.topics.domain.entities import Topic, TopicMap, TopicPoint

CLUSTER_SPREAD = 0.12


@dataclass(frozen=True, slots=True)
class MockCluster:
    label: str
    keywords: tuple[str, ...]
    center_x: float
    center_y: float


CLUSTERS = (
    MockCluster("Video Quality", ("camera", "sound", "editing"), -0.5, 0.5),
    MockCluster("Price Discussion", ("price", "value", "cost"), 0.5, 0.5),
    MockCluster("Negative Reactions", ("criticism", "complaint", "bad"), -0.5, -0.5),
    MockCluster("Content Feedback", ("suggestion", "request", "idea"), 0.5, -0.5),
)


class MockTopicModel:
    """Deterministic stand-in: spreads comments over four fixed clusters by text hash."""

    def discover(self, batch: CommentBatch) -> TopicMap:
        points = tuple(self._place(row, text) for row, text in enumerate(batch.comments, start=1))
        return TopicMap(topics=self._summarize(points), points=points)

    def _place(self, row: int, text: str) -> TopicPoint:
        digest = hashlib.sha256(text.encode()).digest()
        cluster_id = digest[0] % len(CLUSTERS)
        cluster = CLUSTERS[cluster_id]
        return TopicPoint(
            row=row,
            text=text,
            topic_id=cluster_id,
            x=round(cluster.center_x + self._jitter(digest[1]), 4),
            y=round(cluster.center_y + self._jitter(digest[2]), 4),
        )

    def _jitter(self, byte: int) -> float:
        return (byte / 255 - 0.5) * 2 * CLUSTER_SPREAD

    def _summarize(self, points: tuple[TopicPoint, ...]) -> tuple[Topic, ...]:
        counts = {cluster_id: 0 for cluster_id in range(len(CLUSTERS))}
        for point in points:
            counts[point.topic_id] += 1
        return tuple(
            Topic(
                id=cluster_id,
                label=CLUSTERS[cluster_id].label,
                keywords=CLUSTERS[cluster_id].keywords,
                comment_count=count,
                share=count / len(points),
            )
            for cluster_id, count in counts.items()
            if count > 0
        )
