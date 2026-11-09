from fastapi import APIRouter
from pydantic import BaseModel, Field

from app.core.config import Settings

router = APIRouter(tags=["Health"])


class HealthResponse(BaseModel):
    status: str = Field(examples=["ok"])
    version: str = Field(examples=["0.1.0"])


@router.get("/health", summary="Service health check")
def get_health() -> HealthResponse:
    return HealthResponse(status="ok", version=Settings().app_version)
