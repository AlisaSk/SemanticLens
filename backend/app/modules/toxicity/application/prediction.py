from collections.abc import Sequence

from app.modules.toxicity.domain.entities import (
    CommentAnalysis,
    ToxicityModelKind,
    ToxicityScores,
)
from app.modules.toxicity.domain.ports import ToxicityModel
from app.shared.application.guarded_model_call import guarded_model_call
from app.shared.domain.errors import AnalysisFailedError
from app.shared.domain.strategy import StrategyRegistry

ToxicityModelRegistry = StrategyRegistry[ToxicityModelKind, ToxicityModel]


def analyze_texts(model: ToxicityModel, texts: Sequence[str]) -> tuple[CommentAnalysis, ...]:
    scores = guarded_model_call(lambda: model.predict(texts))
    return _pair_with_texts(texts, scores)


def _pair_with_texts(
    texts: Sequence[str], scores: Sequence[ToxicityScores]
) -> tuple[CommentAnalysis, ...]:
    if len(scores) != len(texts):
        raise AnalysisFailedError(f"model returned {len(scores)} results for {len(texts)} texts")
    return tuple(CommentAnalysis(text, score) for text, score in zip(texts, scores, strict=True))
