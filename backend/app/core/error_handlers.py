import logging
from http import HTTPStatus

from fastapi import FastAPI, Request
from fastapi.encoders import jsonable_encoder
from fastapi.exceptions import RequestValidationError
from fastapi.responses import JSONResponse
from starlette.exceptions import HTTPException as StarletteHTTPException

from app.shared.domain.errors import DomainError, ErrorCode

logger = logging.getLogger(__name__)

STATUS_BY_ERROR_CODE: dict[ErrorCode, int] = {
    ErrorCode.EMPTY_COMMENT: HTTPStatus.UNPROCESSABLE_ENTITY,
    ErrorCode.EMPTY_BATCH: HTTPStatus.UNPROCESSABLE_ENTITY,
    ErrorCode.EMPTY_COMMENT_ROWS: HTTPStatus.UNPROCESSABLE_ENTITY,
    ErrorCode.TOO_MANY_COMMENTS: HTTPStatus.UNPROCESSABLE_ENTITY,
    ErrorCode.INVALID_CSV: HTTPStatus.UNPROCESSABLE_ENTITY,
    ErrorCode.MISSING_COLUMN: HTTPStatus.UNPROCESSABLE_ENTITY,
    ErrorCode.NO_USABLE_TOPICS: HTTPStatus.UNPROCESSABLE_ENTITY,
    ErrorCode.REQUEST_VALIDATION_FAILED: HTTPStatus.UNPROCESSABLE_ENTITY,
    ErrorCode.MODEL_NOT_AVAILABLE: HTTPStatus.BAD_REQUEST,
    ErrorCode.NOT_FOUND: HTTPStatus.NOT_FOUND,
    ErrorCode.ANALYSIS_FAILED: HTTPStatus.INTERNAL_SERVER_ERROR,
    ErrorCode.INTERNAL_ERROR: HTTPStatus.INTERNAL_SERVER_ERROR,
}


def error_response(
    status_code: int,
    code: ErrorCode,
    message: str,
    details: dict | None = None,  # type: ignore[type-arg]
) -> JSONResponse:
    body = {"error": {"code": code, "message": message, "details": details or {}}}
    return JSONResponse(status_code=status_code, content=jsonable_encoder(body))


async def handle_domain_error(_: Request, error: Exception) -> JSONResponse:
    assert isinstance(error, DomainError)
    return error_response(
        STATUS_BY_ERROR_CODE[error.code], error.code, error.message, error.details
    )


async def handle_request_validation(_: Request, error: Exception) -> JSONResponse:
    assert isinstance(error, RequestValidationError)
    return error_response(
        HTTPStatus.UNPROCESSABLE_ENTITY,
        ErrorCode.REQUEST_VALIDATION_FAILED,
        "The request is not valid. Check the highlighted fields and try again.",
        {"errors": jsonable_encoder(error.errors(), custom_encoder={Exception: str})},
    )


async def handle_http_exception(_: Request, error: Exception) -> JSONResponse:
    assert isinstance(error, StarletteHTTPException)
    if error.status_code == HTTPStatus.NOT_FOUND:
        return error_response(
            error.status_code, ErrorCode.NOT_FOUND, "This address does not exist."
        )
    code = (
        ErrorCode.INTERNAL_ERROR
        if error.status_code >= HTTPStatus.INTERNAL_SERVER_ERROR
        else ErrorCode.REQUEST_VALIDATION_FAILED
    )
    return error_response(error.status_code, code, str(error.detail))


async def handle_unexpected_error(_: Request, error: Exception) -> JSONResponse:
    logger.exception("Unhandled error", exc_info=error)
    return error_response(
        HTTPStatus.INTERNAL_SERVER_ERROR,
        ErrorCode.INTERNAL_ERROR,
        "Something went wrong on our side. Please try again.",
    )


def register_error_handlers(app: FastAPI) -> None:
    app.add_exception_handler(DomainError, handle_domain_error)
    app.add_exception_handler(RequestValidationError, handle_request_validation)
    app.add_exception_handler(StarletteHTTPException, handle_http_exception)
    app.add_exception_handler(Exception, handle_unexpected_error)
