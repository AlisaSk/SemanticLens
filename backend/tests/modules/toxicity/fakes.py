from collections.abc import Sequence

from app.modules.toxicity.domain.entities import ToxicityCategory, ToxicityScores


def build_scores(**overrides: float) -> ToxicityScores:
    values = {category: 0.0 for category in ToxicityCategory}
    values.update({ToxicityCategory(name): score for name, score in overrides.items()})
    return ToxicityScores(values)


class FakeToxicityModel:
    """Marks comments containing 'bad' as toxic; remembers what it was asked to predict."""

    def __init__(self) -> None:
        self.received_texts: list[str] = []

    def predict(self, texts: Sequence[str]) -> list[ToxicityScores]:
        self.received_texts.extend(texts)
        return [build_scores(toxic=0.9 if "bad" in text else 0.1) for text in texts]


class FailingToxicityModel:
    def predict(self, texts: Sequence[str]) -> list[ToxicityScores]:
        raise RuntimeError("model crashed")


class WrongLengthToxicityModel:
    def predict(self, texts: Sequence[str]) -> list[ToxicityScores]:
        return []
