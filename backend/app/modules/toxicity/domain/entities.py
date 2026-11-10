from collections.abc import Mapping
from dataclasses import dataclass
from enum import StrEnum

from app.shared.domain.errors import AnalysisFailedError
from app.shared.domain.strategy import ModelInfo

TOXICITY_THRESHOLD = 0.5


class ToxicityCategory(StrEnum):
    TOXIC = "toxic"
    SEVERE_TOXIC = "severe_toxic"
    OBSCENE = "obscene"
    THREAT = "threat"
    INSULT = "insult"
    IDENTITY_HATE = "identity_hate"


class ToxicityModelKind(StrEnum):
    MOCK = "mock"
    DUMMY = "dummy"
    TFIDF_LOGREG = "tfidf_logreg"
    DISTILBERT = "distilbert"


# Every kind is described here, including planned ones that are not implemented yet.
TOXICITY_MODEL_INFOS: dict[ToxicityModelKind, ModelInfo] = {
    ToxicityModelKind.MOCK: ModelInfo(
        "Mock (demo)", "Keyword-based demo model. Deterministic, used to showcase the interface."
    ),
    ToxicityModelKind.DUMMY: ModelInfo(
        "Dummy baseline", "Ignores the text and returns the label frequencies of the dataset."
    ),
    ToxicityModelKind.TFIDF_LOGREG: ModelInfo(
        "TF-IDF + Logistic Regression", "Classic text classifier trained on the Jigsaw dataset."
    ),
    ToxicityModelKind.DISTILBERT: ModelInfo(
        "DistilBERT (fine-tuned)", "Transformer model fine-tuned for toxicity detection."
    ),
}


class InvalidScoresError(AnalysisFailedError):
    pass


@dataclass(frozen=True, slots=True)
class ToxicityScores:
    """Probability in [0, 1] for each of the six toxicity categories."""

    values: Mapping[ToxicityCategory, float]

    def __post_init__(self) -> None:
        missing = set(ToxicityCategory) - set(self.values)
        if missing:
            raise InvalidScoresError(f"missing categories: {sorted(missing)}")
        out_of_range = [name for name, score in self.values.items() if not 0.0 <= score <= 1.0]
        if out_of_range:
            raise InvalidScoresError(f"scores out of range [0, 1]: {sorted(out_of_range)}")

    def score_of(self, category: ToxicityCategory) -> float:
        return self.values[category]

    @property
    def overall(self) -> float:
        return max(self.values.values())

    def is_toxic(self, threshold: float = TOXICITY_THRESHOLD) -> bool:
        return self.overall >= threshold


@dataclass(frozen=True, slots=True)
class CommentAnalysis:
    text: str
    scores: ToxicityScores

    @property
    def is_toxic(self) -> bool:
        return self.scores.is_toxic()


@dataclass(frozen=True, slots=True)
class CommentAnalysisResult:
    model: ToxicityModelKind
    analysis: CommentAnalysis


@dataclass(frozen=True, slots=True)
class BatchAnalysisResult:
    model: ToxicityModelKind
    analyses: tuple[CommentAnalysis, ...]

    @property
    def toxic_count(self) -> int:
        return sum(1 for analysis in self.analyses if analysis.is_toxic)
