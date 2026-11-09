from dataclasses import dataclass
from enum import StrEnum

from app.shared.domain.errors import DomainError, ErrorCode


class TopicModelKind(StrEnum):
    MOCK = "mock"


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
