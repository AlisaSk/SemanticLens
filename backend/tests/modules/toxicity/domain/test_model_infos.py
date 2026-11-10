from app.modules.toxicity.domain.entities import TOXICITY_MODEL_INFOS, ToxicityModelKind


def test_every_toxicity_model_kind_is_described() -> None:
    assert set(TOXICITY_MODEL_INFOS) == set(ToxicityModelKind)


def test_planned_models_from_the_report_are_listed() -> None:
    kinds = {kind.value for kind in ToxicityModelKind}

    assert {"tfidf_logreg", "distilbert"} <= kinds


def test_descriptions_are_filled_in() -> None:
    for info in TOXICITY_MODEL_INFOS.values():
        assert info.label
        assert info.description
