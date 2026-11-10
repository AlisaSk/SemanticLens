from fastapi.testclient import TestClient

from app.core.config import Settings
from app.core.container import build_container
from app.main import create_app
from app.modules.toxicity.domain.entities import ToxicityModelKind
from app.modules.toxicity.domain.ports import ToxicityModel
from app.shared.domain.strategy import StrategyRegistry
from tests.modules.toxicity.fakes import FailingToxicityModel

SCORE_FIELDS = {"toxic", "severe_toxic", "obscene", "threat", "insult", "identity_hate"}


def csv_upload(content: bytes, filename: str = "comments.csv") -> dict[str, tuple[str, bytes, str]]:
    return {"file": (filename, content, "text/csv")}


def test_analyze_returns_scores_for_all_categories(client: TestClient) -> None:
    response = client.post("/api/toxicity/analyze", json={"text": "You are such an idiot!"})

    assert response.status_code == 200
    body = response.json()
    assert body["model"] == "mock"
    assert body["analysis"]["text"] == "You are such an idiot!"
    assert body["analysis"]["is_toxic"] is True
    assert body["analysis"]["overall_score"] >= 0.5
    assert set(body["analysis"]["scores"]) == SCORE_FIELDS


def test_analyze_accepts_an_explicit_model(client: TestClient) -> None:
    response = client.post("/api/toxicity/analyze", json={"text": "hello", "model": "dummy"})

    assert response.status_code == 200
    assert response.json()["model"] == "dummy"


def test_analyze_rejects_blank_text_with_plain_language_error(client: TestClient) -> None:
    response = client.post("/api/toxicity/analyze", json={"text": "   "})

    assert response.status_code == 422
    error = response.json()["error"]
    assert error["code"] == "empty_comment"
    assert "enter some text" in error["message"]


def test_analyze_rejects_unknown_model_name(client: TestClient) -> None:
    response = client.post("/api/toxicity/analyze", json={"text": "hello", "model": "gpt"})

    assert response.status_code == 422
    assert response.json()["error"]["code"] == "request_validation_failed"


def test_analyze_rejects_missing_text(client: TestClient) -> None:
    response = client.post("/api/toxicity/analyze", json={})

    assert response.status_code == 422
    assert response.json()["error"]["code"] == "request_validation_failed"


def test_analyze_rejects_model_that_is_not_enabled() -> None:
    settings = Settings(toxicity_enabled_models=[ToxicityModelKind.MOCK])
    with TestClient(create_app(settings)) as limited_client:
        response = limited_client.post(
            "/api/toxicity/analyze", json={"text": "hello", "model": "dummy"}
        )

    assert response.status_code == 400
    assert response.json()["error"]["code"] == "model_not_available"


def test_analyze_reports_model_crash_as_server_error() -> None:
    registry: StrategyRegistry[ToxicityModelKind, ToxicityModel] = StrategyRegistry(
        ToxicityModelKind.MOCK, {ToxicityModelKind.MOCK: FailingToxicityModel()}
    )
    container = build_container(Settings(), toxicity_registry=registry)
    with TestClient(create_app(container=container)) as failing_client:
        response = failing_client.post("/api/toxicity/analyze", json={"text": "hello"})

    assert response.status_code == 500
    assert response.json()["error"]["code"] == "analysis_failed"


def test_batch_returns_one_result_per_row(client: TestClient) -> None:
    content = b"comment_text\nGreat video\nYou idiot\n"

    response = client.post("/api/toxicity/batch", files=csv_upload(content))

    assert response.status_code == 200
    body = response.json()
    assert body["model"] == "mock"
    assert body["total"] == 2
    assert body["toxic_count"] == 1
    assert [row["row"] for row in body["results"]] == [1, 2]
    assert body["results"][1]["text"] == "You idiot"
    assert body["results"][1]["is_toxic"] is True
    assert set(body["results"][0]["scores"]) == SCORE_FIELDS


def test_batch_accepts_model_as_form_field(client: TestClient) -> None:
    response = client.post(
        "/api/toxicity/batch",
        files=csv_upload(b"comment_text\nhello\n"),
        data={"model": "dummy"},
    )

    assert response.status_code == 200
    assert response.json()["model"] == "dummy"


def test_batch_explains_missing_column(client: TestClient) -> None:
    response = client.post("/api/toxicity/batch", files=csv_upload(b"text\nhello\n"))

    assert response.status_code == 422
    error = response.json()["error"]
    assert error["code"] == "missing_column"
    assert error["details"]["expected"] == "comment_text"


def test_batch_rejects_blank_rows(client: TestClient) -> None:
    response = client.post("/api/toxicity/batch", files=csv_upload(b"comment_text\nok\n \n"))

    assert response.status_code == 422
    assert response.json()["error"]["code"] == "empty_comment_rows"


def test_batch_rejects_more_than_the_limit(client: TestClient) -> None:
    content = b"comment_text\n" + b"text\n" * 1001

    response = client.post("/api/toxicity/batch", files=csv_upload(content))

    assert response.status_code == 422
    assert response.json()["error"]["code"] == "too_many_comments"


def test_batch_rejects_non_csv_content(client: TestClient) -> None:
    response = client.post("/api/toxicity/batch", files=csv_upload(b"\x89PNG\xff\xfe\x00"))

    assert response.status_code == 422
    assert response.json()["error"]["code"] == "invalid_csv"


def test_batch_requires_a_file(client: TestClient) -> None:
    response = client.post("/api/toxicity/batch")

    assert response.status_code == 422
    assert response.json()["error"]["code"] == "request_validation_failed"


def test_models_endpoint_describes_every_model_and_its_availability(client: TestClient) -> None:
    response = client.get("/api/toxicity/models")

    assert response.status_code == 200
    body = response.json()
    assert body["default"] == "mock"
    options = {option["kind"]: option for option in body["models"]}
    assert set(options) == {"mock", "dummy", "tfidf_logreg", "distilbert"}
    assert options["mock"]["is_available"] is True
    assert options["dummy"]["is_available"] is True
    assert options["distilbert"]["is_available"] is False
    assert options["distilbert"]["label"] == "DistilBERT (fine-tuned)"
    assert all(option["description"] for option in options.values())


def test_models_endpoint_lists_models_in_a_stable_order(client: TestClient) -> None:
    kinds = [option["kind"] for option in client.get("/api/toxicity/models").json()["models"]]

    assert kinds == ["mock", "dummy", "tfidf_logreg", "distilbert"]


def test_analyze_rejects_a_planned_model_that_is_not_implemented_yet(client: TestClient) -> None:
    response = client.post("/api/toxicity/analyze", json={"text": "hello", "model": "distilbert"})

    assert response.status_code == 400
    assert response.json()["error"]["code"] == "model_not_available"
