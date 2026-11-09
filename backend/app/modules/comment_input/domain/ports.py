from typing import Protocol

from app.modules.comment_input.domain.entities import CommentBatch


class CommentBatchReader(Protocol):
    def read(self, content: bytes) -> CommentBatch: ...
