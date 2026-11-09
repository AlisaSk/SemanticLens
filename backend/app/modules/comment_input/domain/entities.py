from collections.abc import Iterable
from dataclasses import dataclass

from app.modules.comment_input.domain.errors import (
    EmptyBatchError,
    EmptyCommentError,
    EmptyCommentRowsError,
    TooManyCommentsError,
)
from app.modules.comment_input.domain.rules import MAX_COMMENTS_PER_BATCH


def ensure_comment_text(text: str) -> str:
    if not text.strip():
        raise EmptyCommentError
    return text


@dataclass(frozen=True, slots=True)
class CommentBatch:
    """Validated list of comments. Row numbers are 1-based and exclude the CSV header."""

    comments: tuple[str, ...]

    def __post_init__(self) -> None:
        if not self.comments:
            raise EmptyBatchError
        if len(self.comments) > MAX_COMMENTS_PER_BATCH:
            raise TooManyCommentsError(len(self.comments))
        blank_rows = [row for row, text in enumerate(self.comments, start=1) if not text.strip()]
        if blank_rows:
            raise EmptyCommentRowsError(blank_rows)

    @classmethod
    def from_texts(cls, texts: Iterable[str]) -> "CommentBatch":
        return cls(tuple(texts))

    def __len__(self) -> int:
        return len(self.comments)
