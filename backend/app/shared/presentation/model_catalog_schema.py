from pydantic import BaseModel, Field

from app.shared.domain.strategy import ModelCatalog


class ModelOptionSchema(BaseModel):
    kind: str = Field(description="Value to send as `model` in requests.")
    label: str = Field(description="Human-readable name.")
    description: str = Field(description="One-sentence explanation of the model.")
    is_available: bool = Field(
        description="False for planned models that are not implemented or enabled yet."
    )


class ModelCatalogResponse(BaseModel):
    default: str = Field(description="Model used when the request does not name one.")
    models: list[ModelOptionSchema] = Field(description="Every known model, in display order.")

    @classmethod
    def from_catalog(cls, catalog: ModelCatalog) -> "ModelCatalogResponse":  # type: ignore[type-arg]
        return cls(
            default=str(catalog.default_kind),
            models=[
                ModelOptionSchema(
                    kind=str(entry.kind),
                    label=entry.label,
                    description=entry.description,
                    is_available=entry.is_available,
                )
                for entry in catalog.entries
            ],
        )
