from collections.abc import Sequence

from app.modules.toxicity.domain.entities import ToxicityCategory, ToxicityScores

# Label frequencies of the Jigsaw training set: what a "most frequent label" baseline predicts.
JIGSAW_LABEL_PRIORS: dict[ToxicityCategory, float] = {
    ToxicityCategory.TOXIC: 0.096,
    ToxicityCategory.SEVERE_TOXIC: 0.010,
    ToxicityCategory.OBSCENE: 0.053,
    ToxicityCategory.THREAT: 0.003,
    ToxicityCategory.INSULT: 0.049,
    ToxicityCategory.IDENTITY_HATE: 0.009,
}


class DummyBaselineToxicityModel:
    """Ignores the text and always returns the dataset label priors."""

    def predict(self, texts: Sequence[str]) -> list[ToxicityScores]:
        return [ToxicityScores(JIGSAW_LABEL_PRIORS) for _ in texts]
