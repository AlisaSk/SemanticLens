from dataclasses import dataclass
from enum import StrEnum

from app.shared.domain.errors import DomainError, ErrorCode
from app.shared.domain.strategy import ModelInfo


class TopicModelKind(StrEnum):
    MOCK = "mock"
    TFIDF_KMEANS = "tfidf_kmeans"
    SBERT_KMEANS = "sbert_kmeans"
    BERTOPIC = "bertopic"


# Every kind is described here, including planned ones that are not implemented yet.
TOPIC_MODEL_INFOS: dict[TopicModelKind, ModelInfo] = {
    TopicModelKind.MOCK: ModelInfo(
        "Mock (demo)", "Demo model that sorts comments into four fixed themes."
    ),
    TopicModelKind.TFIDF_KMEANS: ModelInfo(
        "TF-IDF + K-Means", "Baseline: word-frequency vectors grouped with K-Means."
    ),
    TopicModelKind.SBERT_KMEANS: ModelInfo(
        "Sentence Transformers + K-Means", "Sentence embeddings grouped with K-Means."
    ),
    TopicModelKind.BERTOPIC: ModelInfo(
        "BERTopic (UMAP + HDBSCAN)", "Advanced topic model that also finds the number of topics."
    ),
}


class NoUsableTopicsError(DomainError):
    def __init__(self) -> None:
        super().__init__(
            ErrorCode.NO_USABLE_TOPICS,
            "We could not find clear topics in these comments. "
            "Try a file with more comments or more varied text.",
        )


@dataclass(frozen=True, slots=True)
class Topic:
    id: int
    label: str
    keywords: tuple[str, ...]
    comment_count: int
    share: float


@dataclass(frozen=True, slots=True)
class TopicPoint:
    """A comment placed on the 2D map. `row` is the 1-based row of the source batch."""

    row: int
    text: str
    topic_id: int
    x: float
    y: float


@dataclass(frozen=True, slots=True)
class TopicMap:
    topics: tuple[Topic, ...]
    points: tuple[TopicPoint, ...]

    def __post_init__(self) -> None:
        if not self.topics or not self.points:
            raise NoUsableTopicsError


@dataclass(frozen=True, slots=True)
class TopicDiscoveryResult:
    model: TopicModelKind
    topic_map: TopicMap
