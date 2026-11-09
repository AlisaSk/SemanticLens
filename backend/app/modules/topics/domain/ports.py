from typing import Protocol

from app.modules.comment_input.domain.entities import CommentBatch
from app.modules.topics.domain.entities import TopicMap


class TopicModel(Protocol):
    """Strategy interface: every topic discovery model implements it."""

    def discover(self, batch: CommentBatch) -> TopicMap: ...
