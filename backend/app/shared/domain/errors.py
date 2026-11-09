from enum import StrEnum
from typing import Any


class ErrorCode(StrEnum):
    EMPTY_COMMENT = "empty_comment"
    EMPTY_BATCH = "empty_batch"
    EMPTY_COMMENT_ROWS = "empty_comment_rows"
    TOO_MANY_COMMENTS = "too_many_comments"
    INVALID_CSV = "invalid_csv"
    MISSING_COLUMN = "missing_column"
    MODEL_NOT_AVAILABLE = "model_not_available"
    ANALYSIS_FAILED = "analysis_failed"
    NO_USABLE_TOPICS = "no_usable_topics"
    REQUEST_VALIDATION_FAILED = "request_validation_failed"
    NOT_FOUND = "not_found"
    INTERNAL_ERROR = "internal_error"


class DomainError(Exception):
    """Base error carrying a stable machine code and a plain-language message."""

    def __init__(
        self,
        code: ErrorCode,
        message: str,
        details: dict[str, Any] | None = None,
    ) -> None:
        super().__init__(message)
        self.code = code
        self.message = message
        self.details = details or {}


class AnalysisFailedError(DomainError):
    def __init__(self, reason: str) -> None:
        super().__init__(
            ErrorCode.ANALYSIS_FAILED,
            "The analysis failed. Please try again.",
            {"reason": reason},
        )
