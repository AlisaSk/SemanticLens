from fastapi import APIRouter, FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.core.config import Settings
from app.core.container import Container, build_container
from app.core.error_handlers import register_error_handlers
from app.modules.health.presentation.router import router as health_router
from app.modules.topics.presentation.router import router as topics_router
from app.modules.toxicity.presentation.router import router as toxicity_router
from app.shared.presentation.error_schemas import ErrorResponse

API_PREFIX = "/api"

DESCRIPTION = """
SemanticLens backend: toxicity detection for single comments and CSV files,
and topic discovery for CSV files.

All errors use one shape: `{"error": {"code": "...", "message": "...", "details": {}}}`.
"""

TAGS_METADATA = [
    {"name": "Toxicity", "description": "Score comments for six toxicity categories."},
    {"name": "Topics", "description": "Group similar comments into topics on a 2D map."},
    {"name": "Health", "description": "Service status."},
]


def create_app(settings: Settings | None = None, container: Container | None = None) -> FastAPI:
    settings = settings or Settings()
    app = FastAPI(
        title="SemanticLens API",
        description=DESCRIPTION,
        version=settings.app_version,
        openapi_tags=TAGS_METADATA,
        docs_url=f"{API_PREFIX}/docs",
        redoc_url=f"{API_PREFIX}/redoc",
        openapi_url=f"{API_PREFIX}/openapi.json",
    )
    app.state.container = container or build_container(settings)
    app.add_middleware(
        CORSMiddleware,
        allow_origins=settings.cors_origins,
        allow_methods=["*"],
        allow_headers=["*"],
    )
    register_error_handlers(app)
    app.include_router(_build_api_router())
    _expose_error_schema(app)
    return app


def _build_api_router() -> APIRouter:
    api_router = APIRouter(prefix=API_PREFIX)
    api_router.include_router(health_router)
    api_router.include_router(toxicity_router)
    api_router.include_router(topics_router)
    return api_router


def _expose_error_schema(app: FastAPI) -> None:
    """Makes sure ErrorResponse is listed in OpenAPI even for routes without explicit errors."""
    original_openapi = app.openapi

    def openapi_with_error_schema() -> dict:  # type: ignore[type-arg]
        schema = original_openapi()
        schemas = schema.setdefault("components", {}).setdefault("schemas", {})
        schemas.setdefault(
            "ErrorResponse",
            ErrorResponse.model_json_schema(ref_template="#/components/schemas/{model}"),
        )
        return schema

    app.openapi = openapi_with_error_schema  # type: ignore[method-assign]


app = create_app()
