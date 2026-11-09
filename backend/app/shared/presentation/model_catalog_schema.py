from pydantic import BaseModel, Field

from app.shared.domain.strategy import ModelCatalog


class ModelCatalogResponse(BaseModel):
    default: str = Field(description="Model used when the request does not name one.")
    available: list[str] = Field(description="Models that can be requested.")

    @classmethod
    def from_catalog(cls, catalog: ModelCatalog) -> "ModelCatalogResponse":  # type: ignore[type-arg]
        return cls(
            default=str(catalog.default_kind),
            available=[str(kind) for kind in catalog.available_kinds],
        )
