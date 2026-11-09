import pytest

from app.modules.comment_input.domain.entities import CommentBatch, ensure_comment_text
from app.modules.comment_input.domain.errors import (
    EmptyBatchError,
    EmptyCommentError,
    EmptyCommentRowsError,
    TooManyCommentsError,
)
from app.modules.comment_input.domain.rules import MAX_COMMENTS_PER_BATCH
from app.shared.domain.errors import ErrorCode


def test_batch_keeps_original_comments() -> None:
    batch = CommentBatch.from_texts(["first", " second "])

    assert batch.comments == ("first", " second ")
    assert len(batch) == 2


def test_batch_accepts_exactly_the_limit() -> None:
    batch = CommentBatch.from_texts(["text"] * MAX_COMMENTS_PER_BATCH)

    assert len(batch) == MAX_COMMENTS_PER_BATCH


def test_empty_batch_is_rejected() -> None:
    with pytest.raises(EmptyBatchError) as error:
        CommentBatch.from_texts([])

    assert error.value.code == ErrorCode.EMPTY_BATCH


def test_batch_over_the_limit_is_rejected() -> None:
    with pytest.raises(TooManyCommentsError) as error:
        CommentBatch.from_texts(["text"] * (MAX_COMMENTS_PER_BATCH + 1))

    assert error.value.code == ErrorCode.TOO_MANY_COMMENTS
    assert error.value.details == {
        "actual": MAX_COMMENTS_PER_BATCH + 1,
        "limit": MAX_COMMENTS_PER_BATCH,
    }


def test_blank_rows_are_reported_with_one_based_numbers() -> None:
    with pytest.raises(EmptyCommentRowsError) as error:
        CommentBatch.from_texts(["ok", "  ", "ok", ""])

    assert error.value.code == ErrorCode.EMPTY_COMMENT_ROWS
    assert error.value.details == {"rows": [2, 4]}


def test_blank_rows_message_is_truncated_for_long_lists() -> None:
    with pytest.raises(EmptyCommentRowsError) as error:
        CommentBatch.from_texts([""] * 25)

    assert "and 15 more" in error.value.message


@pytest.mark.parametrize("text", ["", "   ", "\n\t"])
def test_blank_single_comment_is_rejected(text: str) -> None:
    with pytest.raises(EmptyCommentError) as error:
        ensure_comment_text(text)

    assert error.value.code == ErrorCode.EMPTY_COMMENT


def test_single_comment_is_returned_unchanged() -> None:
    assert ensure_comment_text(" hello ") == " hello "
