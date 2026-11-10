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
class ModelInfo:
    label: str
    description: str


@dataclass(frozen=True, slots=True)
class ModelCatalogEntry[Kind: StrEnum]:
    kind: Kind
    label: str
    description: str
    is_available: bool


@dataclass(frozen=True, slots=True)
class ModelCatalog[Kind: StrEnum]:
    default_kind: Kind
    entries: tuple[ModelCatalogEntry[Kind], ...]

    @property
    def available_kinds(self) -> tuple[Kind, ...]:
        return tuple(entry.kind for entry in self.entries if entry.is_available)


class StrategyRegistry[Kind: StrEnum, Strategy]:
    """Selects an interchangeable strategy (e.g. an ML model) by its kind.

    `model_infos` describes every known model, including planned ones that have no
    strategy yet; those show up in the catalog as unavailable.
    """

    def __init__(
        self,
        default_kind: Kind,
        strategies: Mapping[Kind, Strategy],
        model_infos: Mapping[Kind, ModelInfo] | None = None,
    ) -> None:
        if default_kind not in strategies:
            raise ValueError(f"Default kind '{default_kind}' is not registered")
        self._default_kind = default_kind
        self._strategies = dict(strategies)
        self._model_infos = dict(model_infos or {})

    @property
    def default_kind(self) -> Kind:
        return self._default_kind

    @property
    def available_kinds(self) -> list[Kind]:
        return list(self._strategies)

    def catalog(self) -> ModelCatalog[Kind]:
        undescribed = [kind for kind in self._strategies if kind not in self._model_infos]
        entries = tuple(self._build_entry(kind) for kind in [*self._model_infos, *undescribed])
        return ModelCatalog(self._default_kind, entries)

    def resolve(self, requested_kind: Kind | None = None) -> tuple[Kind, Strategy]:
        kind = requested_kind or self._default_kind
        strategy = self._strategies.get(kind)
        if strategy is None:
            raise ModelNotAvailableError(str(kind), [str(item) for item in self.available_kinds])
        return kind, strategy

    def _build_entry(self, kind: Kind) -> ModelCatalogEntry[Kind]:
        info = self._model_infos.get(kind, ModelInfo(str(kind), ""))
        return ModelCatalogEntry(kind, info.label, info.description, kind in self._strategies)
