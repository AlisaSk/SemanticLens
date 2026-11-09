import pytest

from app.modules.toxicity.domain.entities import (
    BatchAnalysisResult,
    CommentAnalysis,
    InvalidScoresError,
    ToxicityCategory,
    ToxicityModelKind,
    ToxicityScores,
)
from app.shared.domain.errors import ErrorCode
from tests.modules.toxicity.fakes import build_scores


def test_all_six_categories_exist() -> None:
    assert {category.value for category in ToxicityCategory} == {
        "toxic",
        "severe_toxic",
        "obscene",
        "threat",
        "insult",
        "identity_hate",
    }


def test_overall_is_the_highest_category_score() -> None:
    scores = build_scores(toxic=0.4, insult=0.8)

    assert scores.overall == 0.8
    assert scores.score_of(ToxicityCategory.INSULT) == 0.8


def test_is_toxic_uses_threshold_inclusively() -> None:
    assert build_scores(threat=0.5).is_toxic()
    assert not build_scores(threat=0.49).is_toxic()
    assert build_scores(threat=0.3).is_toxic(threshold=0.3)


def test_missing_category_is_rejected() -> None:
    with pytest.raises(InvalidScoresError) as error:
        ToxicityScores({ToxicityCategory.TOXIC: 0.5})

    assert error.value.code == ErrorCode.ANALYSIS_FAILED


@pytest.mark.parametrize("invalid_score", [-0.01, 1.01])
def test_score_outside_probability_range_is_rejected(invalid_score: float) -> None:
    with pytest.raises(InvalidScoresError):
        build_scores(toxic=invalid_score)


def test_analysis_toxicity_follows_scores() -> None:
    assert CommentAnalysis("rude", build_scores(insult=0.9)).is_toxic
    assert not CommentAnalysis("nice", build_scores(insult=0.1)).is_toxic


def test_batch_result_counts_toxic_comments() -> None:
    result = BatchAnalysisResult(
        model=ToxicityModelKind.MOCK,
        analyses=(
            CommentAnalysis("rude", build_scores(toxic=0.9)),
            CommentAnalysis("nice", build_scores()),
            CommentAnalysis("rude too", build_scores(insult=0.7)),
        ),
    )

    assert result.toxic_count == 2
