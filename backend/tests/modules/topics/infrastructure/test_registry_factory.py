import pytest

from app.core.config import Settings
from app.modules.topics.domain.entities import TopicModelKind
from app.modules.topics.infrastructure.registry_factory import (
    TOPIC_MODEL_FACTORIES,
    build_topic_registry,
)


def test_catalog_lists_implemented_models_as_available_and_planned_ones_as_not() -> None:
    registry = build_topic_registry(TopicModelKind.MOCK, [TopicModelKind.MOCK])

    availability = {entry.kind: entry.is_available for entry in registry.catalog().entries}

    assert availability[TopicModelKind.MOCK] is True
    assert availability[TopicModelKind.BERTOPIC] is False
    assert set(availability) == set(TopicModelKind)


def test_enabling_a_model_that_is_not_implemented_fails_loudly() -> None:
    with pytest.raises(ValueError, match="not implemented"):
        build_topic_registry(TopicModelKind.MOCK, [TopicModelKind.BERTOPIC])


def test_every_implemented_model_is_enabled_by_default() -> None:
    assert set(Settings().topics_enabled_models) == set(TOPIC_MODEL_FACTORIES)
