from collections.abc import Sequence
from typing import Protocol

from app.modules.toxicity.domain.entities import ToxicityScores


class ToxicityModel(Protocol):
    """Strategy interface implemented by every toxicity model (mock, baseline, TF-IDF, ...)."""

    def predict(self, texts: Sequence[str]) -> list[ToxicityScores]: ...
