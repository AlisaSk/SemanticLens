from collections.abc import Callable, Sequence

from app.modules.toxicity.application.prediction import ToxicityModelRegistry
from app.modules.toxicity.domain.entities import TOXICITY_MODEL_INFOS, ToxicityModelKind
from app.modules.toxicity.domain.ports import ToxicityModel
from app.modules.toxicity.infrastructure.models.dummy_model import DummyBaselineToxicityModel
from app.modules.toxicity.infrastructure.models.mock_model import MockToxicityModel

# Register every implemented model here; this is the only place that knows the concrete classes.
# Models that are in ToxicityModelKind but not here show up as "coming soon" in the UI.
TOXICITY_MODEL_FACTORIES: dict[ToxicityModelKind, Callable[[], ToxicityModel]] = {
    ToxicityModelKind.MOCK: MockToxicityModel,
    ToxicityModelKind.DUMMY: DummyBaselineToxicityModel,
}


def _create_model(kind: ToxicityModelKind) -> ToxicityModel:
    factory = TOXICITY_MODEL_FACTORIES.get(kind)
    if factory is None:
        raise ValueError(f"Toxicity model '{kind}' is not implemented yet")
    return factory()


def build_toxicity_registry(
    default_kind: ToxicityModelKind, enabled_kinds: Sequence[ToxicityModelKind]
) -> ToxicityModelRegistry:
    models = {kind: _create_model(kind) for kind in enabled_kinds}
    return ToxicityModelRegistry(default_kind, models, TOXICITY_MODEL_INFOS)
