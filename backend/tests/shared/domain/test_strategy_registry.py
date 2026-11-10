from enum import StrEnum

import pytest

from app.shared.domain.errors import ErrorCode
from app.shared.domain.strategy import ModelInfo, ModelNotAvailableError, StrategyRegistry


class Color(StrEnum):
    RED = "red"
    BLUE = "blue"
    GREEN = "green"


def build_registry() -> StrategyRegistry[Color, str]:
    return StrategyRegistry(Color.RED, {Color.RED: "red-strategy", Color.BLUE: "blue-strategy"})


def test_resolve_returns_default_when_no_kind_requested() -> None:
    assert build_registry().resolve() == (Color.RED, "red-strategy")


def test_resolve_returns_requested_strategy() -> None:
    assert build_registry().resolve(Color.BLUE) == (Color.BLUE, "blue-strategy")


def test_resolve_unregistered_kind_raises_model_not_available() -> None:
    with pytest.raises(ModelNotAvailableError) as error:
        build_registry().resolve(Color.GREEN)

    assert error.value.code == ErrorCode.MODEL_NOT_AVAILABLE
    assert error.value.details == {"requested": "green", "available": ["red", "blue"]}


def test_default_kind_must_be_registered() -> None:
    with pytest.raises(ValueError, match="not registered"):
        StrategyRegistry(Color.GREEN, {Color.RED: "red-strategy"})


def test_catalog_lists_default_and_available_kinds() -> None:
    catalog = build_registry().catalog()

    assert catalog.default_kind == Color.RED
    assert catalog.available_kinds == (Color.RED, Color.BLUE)


def build_described_registry() -> StrategyRegistry[Color, str]:
    infos = {
        Color.RED: ModelInfo("Red model", "The red one"),
        Color.BLUE: ModelInfo("Blue model", "The blue one"),
        Color.GREEN: ModelInfo("Green model", "Planned, not implemented yet"),
    }
    strategies = {Color.RED: "red-strategy", Color.BLUE: "blue-strategy"}
    return StrategyRegistry(Color.RED, strategies, infos)


def test_catalog_entries_describe_every_known_model_in_order() -> None:
    entries = build_described_registry().catalog().entries

    assert [entry.kind for entry in entries] == [Color.RED, Color.BLUE, Color.GREEN]
    assert [entry.label for entry in entries] == ["Red model", "Blue model", "Green model"]
    assert entries[0].description == "The red one"


def test_catalog_marks_only_registered_models_as_available() -> None:
    entries = build_described_registry().catalog().entries

    assert [entry.is_available for entry in entries] == [True, True, False]


def test_available_kinds_exclude_planned_models() -> None:
    catalog = build_described_registry().catalog()

    assert catalog.available_kinds == (Color.RED, Color.BLUE)
    assert catalog.default_kind == Color.RED


def test_catalog_without_descriptions_falls_back_to_the_kind() -> None:
    entries = build_registry().catalog().entries

    assert [(entry.kind, entry.label, entry.is_available) for entry in entries] == [
        (Color.RED, "red", True),
        (Color.BLUE, "blue", True),
    ]


def test_registered_model_without_description_is_still_listed() -> None:
    infos = {Color.RED: ModelInfo("Red model", "The red one")}
    registry = StrategyRegistry(Color.RED, {Color.RED: "r", Color.BLUE: "b"}, infos)

    entries = registry.catalog().entries

    assert [(entry.kind, entry.is_available) for entry in entries] == [
        (Color.RED, True),
        (Color.BLUE, True),
    ]
