import pytest

from app.modules.toxicity.domain.entities import ToxicityCategory
from app.modules.toxicity.infrastructure.models.dummy_model import DummyBaselineToxicityModel
from app.modules.toxicity.infrastructure.models.mock_model import MockToxicityModel


def test_mock_model_flags_insults() -> None:
    scores = MockToxicityModel().predict(["You are such an idiot!"])[0]

    assert scores.score_of(ToxicityCategory.INSULT) >= 0.5
    assert scores.is_toxic()


def test_mock_model_flags_threats() -> None:
    scores = MockToxicityModel().predict(["I will kill you"])[0]

    assert scores.score_of(ToxicityCategory.THREAT) >= 0.5


def test_mock_model_keeps_friendly_text_below_threshold() -> None:
    scores = MockToxicityModel().predict(["Great video, thanks for sharing!"])[0]

    assert not scores.is_toxic()


def test_mock_model_is_deterministic() -> None:
    texts = ["You are an idiot", "Lovely work"]

    assert MockToxicityModel().predict(texts) == MockToxicityModel().predict(texts)


def test_mock_model_returns_one_result_per_text_with_all_categories() -> None:
    results = MockToxicityModel().predict(["a", "b", "c"])

    assert len(results) == 3
    assert all(set(result.values) == set(ToxicityCategory) for result in results)


@pytest.mark.parametrize("text", ["idiot", "hello", ""])
def test_dummy_baseline_returns_the_same_priors_for_any_text(text: str) -> None:
    results = DummyBaselineToxicityModel().predict([text, "another"])

    assert results[0] == results[1]
    assert not results[0].is_toxic()
