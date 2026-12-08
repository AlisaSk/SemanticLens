from app.modules.topics.domain.entities import TOPIC_MODEL_INFOS, TopicModelKind


def test_every_topic_model_kind_is_described() -> None:
    assert set(TOPIC_MODEL_INFOS) == set(TopicModelKind)


def test_planned_models_from_the_report_are_listed() -> None:
    kinds = {kind.value for kind in TopicModelKind}

    assert {"tfidf_kmeans", "sbert_kmeans", "bertopic"} <= kinds


def test_descriptions_are_filled_in() -> None:
    for info in TOPIC_MODEL_INFOS.values():
        assert info.label
        assert info.description
