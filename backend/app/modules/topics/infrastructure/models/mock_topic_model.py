import hashlib

from app.modules.comment_input.domain.entities import CommentBatch
from app.modules.topics.domain.entities import Topic, TopicMap, TopicPoint
from app.modules.topics.infrastructure.models.mock_clusters import CLUSTERS

CLUSTER_SPREAD = 0.28
BYTE_MAX = 255


class MockTopicModel:
    """Deterministic stand-in: assigns comments to four fixed themes by their trigger words.

    Comments without any trigger word are spread over the clusters by a stable text hash.
    """

    def discover(self, batch: CommentBatch) -> TopicMap:
        points = tuple(self._place(row, text) for row, text in enumerate(batch.comments, start=1))
        return TopicMap(topics=self._summarize(points), points=points)

    def _place(self, row: int, text: str) -> TopicPoint:
        digest = hashlib.sha256(text.encode()).digest()
        cluster_id = self._choose_cluster(text, digest)
        cluster = CLUSTERS[cluster_id]
        return TopicPoint(
            row=row,
            text=text,
            topic_id=cluster_id,
            x=round(cluster.center_x + self._jitter(digest[1], digest[2]), 4),
            y=round(cluster.center_y + self._jitter(digest[3], digest[4]), 4),
        )

    def _choose_cluster(self, text: str, digest: bytes) -> int:
        lowercase_text = text.lower()
        trigger_counts = [cluster.count_triggers(lowercase_text) for cluster in CLUSTERS]
        best_count = max(trigger_counts)
        if best_count == 0:
            return digest[0] % len(CLUSTERS)
        return trigger_counts.index(best_count)

    def _jitter(self, first_byte: int, second_byte: int) -> float:
        """Triangular distribution in [-CLUSTER_SPREAD, CLUSTER_SPREAD], denser near the center."""
        unit = (first_byte + second_byte) / (2 * BYTE_MAX) - 0.5
        return unit * 2 * CLUSTER_SPREAD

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
