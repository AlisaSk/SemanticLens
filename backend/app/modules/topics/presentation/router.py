from typing import Annotated

from fastapi import APIRouter, File, Form, UploadFile

from app.core.dependencies import ContainerDependency
from app.modules.topics.domain.entities import TopicDiscoveryResult, TopicModelKind
from app.modules.topics.presentation.schemas import (
    DiscoverTopicsResponse,
    TopicPointSchema,
    TopicSchema,
)
from app.shared.presentation.error_schemas import ANALYSIS_ERROR_RESPONSES
from app.shared.presentation.model_catalog_schema import ModelCatalogResponse

router = APIRouter(prefix="/topics", tags=["Topics"])


@router.get("/models", summary="List topic discovery models")
def list_models(container: ContainerDependency) -> ModelCatalogResponse:
    return ModelCatalogResponse.from_catalog(container.list_topic_models.execute())


@router.post(
    "/discover",
    summary="Discover topics in a CSV file (UC-3)",
    description="Uses the same CSV format and limits as `/toxicity/batch`.",
    responses=ANALYSIS_ERROR_RESPONSES,
)
def discover_topics(
    container: ContainerDependency,
    file: Annotated[UploadFile, File(description="CSV file with a `comment_text` column.")],
    model: Annotated[TopicModelKind | None, Form(description="Model to use.")] = None,
) -> DiscoverTopicsResponse:
    result = container.discover_topics.execute(file.file.read(), model)
    return _to_response(result)


def _to_response(result: TopicDiscoveryResult) -> DiscoverTopicsResponse:
    topic_map = result.topic_map
    return DiscoverTopicsResponse(
        model=result.model,
        total=len(topic_map.points),
        topics=[
            TopicSchema(
                id=topic.id,
                label=topic.label,
                keywords=list(topic.keywords),
                comment_count=topic.comment_count,
                share=topic.share,
            )
            for topic in topic_map.topics
        ],
        points=[
            TopicPointSchema(
                row=point.row, text=point.text, topic_id=point.topic_id, x=point.x, y=point.y
            )
            for point in topic_map.points
        ],
    )
