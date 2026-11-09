from collections.abc import Sequence

from app.modules.comment_input.domain.rules import COMMENT_COLUMN_NAME, MAX_COMMENTS_PER_BATCH
from app.shared.domain.errors import DomainError, ErrorCode


class EmptyCommentError(DomainError):
    def __init__(self) -> None:
        super().__init__(ErrorCode.EMPTY_COMMENT, "Please enter some text to analyze.")


class EmptyBatchError(DomainError):
    def __init__(self) -> None:
        super().__init__(ErrorCode.EMPTY_BATCH, "The file does not contain any comments.")


class EmptyCommentRowsError(DomainError):
    def __init__(self, rows: Sequence[int]) -> None:
        super().__init__(
            ErrorCode.EMPTY_COMMENT_ROWS,
            f"Some rows have no comment text (rows: {_preview_rows(rows)}). "
            "Fill or remove them and upload the file again.",
            {"rows": list(rows)},
        )


class TooManyCommentsError(DomainError):
    def __init__(self, actual: int) -> None:
        super().__init__(
            ErrorCode.TOO_MANY_COMMENTS,
            f"The file has {actual} comments, but the limit is {MAX_COMMENTS_PER_BATCH}. "
            "Split it into smaller files.",
            {"actual": actual, "limit": MAX_COMMENTS_PER_BATCH},
        )


class InvalidCsvError(DomainError):
    def __init__(self, reason: str) -> None:
        super().__init__(
            ErrorCode.INVALID_CSV,
            "The file could not be read as a CSV file. "
            "Check that it is a UTF-8 text file with comma-separated values.",
            {"reason": reason},
        )


class MissingColumnError(DomainError):
    def __init__(self, found_columns: Sequence[str]) -> None:
        super().__init__(
            ErrorCode.MISSING_COLUMN,
            f"The file must have a '{COMMENT_COLUMN_NAME}' column in the first row.",
            {"expected": COMMENT_COLUMN_NAME, "found": list(found_columns)},
        )


_ROWS_PREVIEW_LIMIT = 10


def _preview_rows(rows: Sequence[int]) -> str:
    shown = ", ".join(str(row) for row in rows[:_ROWS_PREVIEW_LIMIT])
    if len(rows) <= _ROWS_PREVIEW_LIMIT:
        return shown
    return f"{shown}, ... and {len(rows) - _ROWS_PREVIEW_LIMIT} more"
