from typing import Annotated

from fastapi import APIRouter, File, Form, UploadFile

from app.core.dependencies import ContainerDependency
from app.modules.toxicity.domain.entities import ToxicityModelKind
from app.modules.toxicity.presentation.mappers import to_batch_response, to_comment_response
from app.modules.toxicity.presentation.schemas import (
    AnalyzeBatchResponse,
    AnalyzeCommentRequest,
    AnalyzeCommentResponse,
)
from app.shared.presentation.error_schemas import ANALYSIS_ERROR_RESPONSES
from app.shared.presentation.model_catalog_schema import ModelCatalogResponse

router = APIRouter(prefix="/toxicity", tags=["Toxicity"])


@router.get("/models", summary="List toxicity models")
def list_models(container: ContainerDependency) -> ModelCatalogResponse:
    return ModelCatalogResponse.from_catalog(container.list_toxicity_models.execute())


@router.post(
    "/analyze",
    summary="Analyze a single comment (UC-1)",
    responses=ANALYSIS_ERROR_RESPONSES,
)
def analyze_comment(
    request: AnalyzeCommentRequest, container: ContainerDependency
) -> AnalyzeCommentResponse:
    result = container.analyze_comment.execute(request.text, request.model)
    return to_comment_response(result)


@router.post(
    "/batch",
    summary="Analyze a CSV file with comments (UC-2)",
    description=(
        "Upload a UTF-8 CSV file with a `comment_text` column and at most 1000 comments. "
        "Row numbers in the response are 1-based and exclude the header."
    ),
    responses=ANALYSIS_ERROR_RESPONSES,
)
def analyze_batch(
    container: ContainerDependency,
    file: Annotated[UploadFile, File(description="CSV file with a `comment_text` column.")],
    model: Annotated[ToxicityModelKind | None, Form(description="Model to use.")] = None,
) -> AnalyzeBatchResponse:
    result = container.analyze_batch.execute(file.file.read(), model)
    return to_batch_response(result)
