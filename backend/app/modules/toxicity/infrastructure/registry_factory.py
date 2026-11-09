from collections.abc import Callable, Sequence

from app.modules.toxicity.application.prediction import ToxicityModelRegistry
from app.modules.toxicity.domain.entities import ToxicityModelKind
from app.modules.toxicity.domain.ports import ToxicityModel
from app.modules.toxicity.infrastructure.models.dummy_model import DummyBaselineToxicityModel
from app.modules.toxicity.infrastructure.models.mock_model import MockToxicityModel

# Register every new model here; this is the only place that knows the concrete classes.
MODEL_FACTORIES: dict[ToxicityModelKind, Callable[[], ToxicityModel]] = {
    ToxicityModelKind.MOCK: MockToxicityModel,
    ToxicityModelKind.DUMMY: DummyBaselineToxicityModel,
}


def build_toxicity_registry(
    default_kind: ToxicityModelKind, enabled_kinds: Sequence[ToxicityModelKind]
) -> ToxicityModelRegistry:
    models = {kind: MODEL_FACTORIES[kind]() for kind in enabled_kinds}
    return ToxicityModelRegistry(default_kind, models)
