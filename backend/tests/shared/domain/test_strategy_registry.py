from enum import StrEnum

import pytest

from app.shared.domain.errors import ErrorCode
from app.shared.domain.strategy import ModelNotAvailableError, StrategyRegistry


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
