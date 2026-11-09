import pytest

from app.modules.comment_input.domain.errors import MissingColumnError
from app.modules.comment_input.infrastructure.csv_reader import CsvCommentBatchReader
from app.modules.toxicity.application.analyze_batch import AnalyzeBatchUseCase
from app.modules.toxicity.domain.entities import ToxicityModelKind
from app.modules.toxicity.domain.ports import ToxicityModel
from app.shared.domain.errors import AnalysisFailedError
from app.shared.domain.strategy import StrategyRegistry
from tests.modules.toxicity.fakes import (
    FailingToxicityModel,
    FakeToxicityModel,
    WrongLengthToxicityModel,
)


def build_use_case(model: ToxicityModel) -> AnalyzeBatchUseCase:
    registry: StrategyRegistry[ToxicityModelKind, ToxicityModel] = StrategyRegistry(
        ToxicityModelKind.MOCK, {ToxicityModelKind.MOCK: model}
    )
    return AnalyzeBatchUseCase(registry, CsvCommentBatchReader())


def test_analyzes_every_comment_in_order() -> None:
    model = FakeToxicityModel()

    result = build_use_case(model).execute(b"comment_text\nfine\nbad one\n")

    assert [analysis.text for analysis in result.analyses] == ["fine", "bad one"]
    assert [analysis.is_toxic for analysis in result.analyses] == [False, True]
    assert result.toxic_count == 1
    assert result.model == ToxicityModelKind.MOCK
    assert model.received_texts == ["fine", "bad one"]


def test_invalid_file_never_reaches_the_model() -> None:
    model = FakeToxicityModel()

    with pytest.raises(MissingColumnError):
        build_use_case(model).execute(b"text\nhello\n")

    assert model.received_texts == []


def test_model_crash_becomes_analysis_failed() -> None:
    with pytest.raises(AnalysisFailedError):
        build_use_case(FailingToxicityModel()).execute(b"comment_text\nhello\n")


def test_model_returning_wrong_number_of_scores_becomes_analysis_failed() -> None:
    with pytest.raises(AnalysisFailedError):
        build_use_case(WrongLengthToxicityModel()).execute(b"comment_text\na\nb\n")
