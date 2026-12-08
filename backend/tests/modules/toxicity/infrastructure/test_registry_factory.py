import pytest

from app.core.config import Settings
from app.modules.toxicity.domain.entities import ToxicityModelKind
from app.modules.toxicity.infrastructure.registry_factory import (
    TOXICITY_MODEL_FACTORIES,
    build_toxicity_registry,
)


def test_catalog_lists_implemented_models_as_available_and_planned_ones_as_not() -> None:
    registry = build_toxicity_registry(ToxicityModelKind.MOCK, [ToxicityModelKind.MOCK])

    availability = {entry.kind: entry.is_available for entry in registry.catalog().entries}

    assert availability[ToxicityModelKind.MOCK] is True
    assert availability[ToxicityModelKind.DISTILBERT] is False
    assert set(availability) == set(ToxicityModelKind)


def test_enabling_a_model_that_is_not_implemented_fails_loudly() -> None:
    with pytest.raises(ValueError, match="not implemented"):
        build_toxicity_registry(ToxicityModelKind.MOCK, [ToxicityModelKind.DISTILBERT])


def test_every_implemented_model_is_enabled_by_default() -> None:
    assert set(Settings().toxicity_enabled_models) == set(TOXICITY_MODEL_FACTORIES)
