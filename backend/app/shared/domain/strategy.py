from collections.abc import Mapping
from dataclasses import dataclass
from enum import StrEnum

from app.shared.domain.errors import DomainError, ErrorCode


class ModelNotAvailableError(DomainError):
    def __init__(self, requested: str, available: list[str]) -> None:
        super().__init__(
            ErrorCode.MODEL_NOT_AVAILABLE,
            f"Model '{requested}' is not available. Choose one of: {', '.join(available)}.",
            {"requested": requested, "available": available},
        )


@dataclass(frozen=True, slots=True)
class ModelCatalog[Kind: StrEnum]:
    default_kind: Kind
    available_kinds: tuple[Kind, ...]


class StrategyRegistry[Kind: StrEnum, Strategy]:
    """Selects an interchangeable strategy (e.g. an ML model) by its kind."""

    def __init__(self, default_kind: Kind, strategies: Mapping[Kind, Strategy]) -> None:
        if default_kind not in strategies:
            raise ValueError(f"Default kind '{default_kind}' is not registered")
        self._default_kind = default_kind
        self._strategies = dict(strategies)

    @property
    def default_kind(self) -> Kind:
        return self._default_kind

    @property
    def available_kinds(self) -> list[Kind]:
        return list(self._strategies)

    def catalog(self) -> ModelCatalog[Kind]:
        return ModelCatalog(self._default_kind, tuple(self._strategies))

    def resolve(self, requested_kind: Kind | None = None) -> tuple[Kind, Strategy]:
        kind = requested_kind or self._default_kind
        strategy = self._strategies.get(kind)
        if strategy is None:
            raise ModelNotAvailableError(str(kind), [str(item) for item in self.available_kinds])
        return kind, strategy
