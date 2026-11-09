from typing import Any

from pydantic import BaseModel, Field

from app.shared.domain.errors import ErrorCode


class ErrorBody(BaseModel):
    code: ErrorCode = Field(description="Stable machine-readable error code.")
    message: str = Field(description="Plain-language explanation that can be shown to the user.")
    details: dict[str, Any] = Field(default_factory=dict, description="Optional extra context.")


class ErrorResponse(BaseModel):
    error: ErrorBody

    model_config = {
        "json_schema_extra": {
            "example": {
                "error": {
                    "code": "missing_column",
                    "message": "The file must have a 'comment_text' column in the first row.",
                    "details": {"expected": "comment_text", "found": ["id", "text"]},
                }
            }
        }
    }


BAD_REQUEST = {"model": ErrorResponse, "description": "Requested model is not available."}
UNPROCESSABLE = {"model": ErrorResponse, "description": "Input failed validation."}
SERVER_ERROR = {"model": ErrorResponse, "description": "Analysis failed; the user can retry."}

ANALYSIS_ERROR_RESPONSES: dict[int | str, dict[str, Any]] = {
    400: BAD_REQUEST,
    422: UNPROCESSABLE,
    500: SERVER_ERROR,
}
