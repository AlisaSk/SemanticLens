import pytest

from app.modules.comment_input.domain.errors import EmptyCommentError
from app.modules.toxicity.application.analyze_comment import AnalyzeCommentUseCase
from app.modules.toxicity.domain.entities import ToxicityModelKind
from app.modules.toxicity.domain.ports import ToxicityModel
from app.shared.domain.errors import AnalysisFailedError
from app.shared.domain.strategy import ModelNotAvailableError, StrategyRegistry
from tests.modules.toxicity.fakes import (
    FailingToxicityModel,
    FakeToxicityModel,
    WrongLengthToxicityModel,
)


def build_use_case(
    model: ToxicityModel, kind: ToxicityModelKind = ToxicityModelKind.MOCK
) -> AnalyzeCommentUseCase:
    registry: StrategyRegistry[ToxicityModelKind, ToxicityModel] = StrategyRegistry(
        kind, {kind: model}
    )
    return AnalyzeCommentUseCase(registry)


def test_returns_analysis_from_the_default_model() -> None:
    model = FakeToxicityModel()

    result = build_use_case(model).execute("this is bad")

    assert result.model == ToxicityModelKind.MOCK
    assert result.analysis.text == "this is bad"
    assert result.analysis.is_toxic
    assert model.received_texts == ["this is bad"]


def test_blank_text_is_rejected_before_the_model_runs() -> None:
    model = FakeToxicityModel()

    with pytest.raises(EmptyCommentError):
        build_use_case(model).execute("   ")

    assert model.received_texts == []


def test_unregistered_model_is_rejected() -> None:
    with pytest.raises(ModelNotAvailableError):
        build_use_case(FakeToxicityModel()).execute("text", ToxicityModelKind.DUMMY)


def test_model_crash_becomes_analysis_failed() -> None:
    with pytest.raises(AnalysisFailedError):
        build_use_case(FailingToxicityModel()).execute("text")


def test_model_returning_wrong_number_of_scores_becomes_analysis_failed() -> None:
    with pytest.raises(AnalysisFailedError):
        build_use_case(WrongLengthToxicityModel()).execute("text")
