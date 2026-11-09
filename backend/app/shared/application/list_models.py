from enum import StrEnum

from app.shared.domain.strategy import ModelCatalog, StrategyRegistry


class ListModelsUseCase[Kind: StrEnum, Strategy]:
    def __init__(self, registry: StrategyRegistry[Kind, Strategy]) -> None:
        self._registry = registry

    def execute(self) -> ModelCatalog[Kind]:
        return self._registry.catalog()
