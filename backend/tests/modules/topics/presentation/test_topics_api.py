from fastapi.testclient import TestClient

from tests.paths import TOPIC_COMMENTS_FILE


def csv_upload(content: bytes) -> dict[str, tuple[str, bytes, str]]:
    return {"file": ("comments.csv", content, "text/csv")}


def build_csv(count: int) -> bytes:
    return b"comment_text\n" + b"".join(f"comment {index}\n".encode() for index in range(count))


def test_discover_returns_topics_and_points(client: TestClient) -> None:
    response = client.post("/api/topics/discover", files=csv_upload(build_csv(30)))

    assert response.status_code == 200
    body = response.json()
    assert body["model"] == "mock"
    assert body["total"] == 30
    assert len(body["points"]) == 30
    assert {"id", "label", "keywords", "comment_count", "share"} <= set(body["topics"][0])
    assert {"row", "text", "topic_id", "x", "y"} <= set(body["points"][0])


def test_discover_uses_the_same_validation_as_batch(client: TestClient) -> None:
    response = client.post("/api/topics/discover", files=csv_upload(b"text\nhello\n"))

    assert response.status_code == 422
    assert response.json()["error"]["code"] == "missing_column"


def test_discover_rejects_more_than_the_limit(client: TestClient) -> None:
    response = client.post("/api/topics/discover", files=csv_upload(build_csv(1001)))

    assert response.status_code == 422
    assert response.json()["error"]["code"] == "too_many_comments"


def test_models_endpoint_describes_every_model_and_its_availability(client: TestClient) -> None:
    response = client.get("/api/topics/models")

    assert response.status_code == 200
    body = response.json()
    assert body["default"] == "mock"
    options = {option["kind"]: option for option in body["models"]}
    assert set(options) == {"mock", "tfidf_kmeans", "sbert_kmeans", "bertopic"}
    assert options["mock"]["is_available"] is True
    assert options["bertopic"]["is_available"] is False


def test_discover_rejects_a_planned_model_that_is_not_implemented_yet(client: TestClient) -> None:
    response = client.post(
        "/api/topics/discover",
        files=csv_upload(build_csv(5)),
        data={"model": "bertopic"},
    )

    assert response.status_code == 400
    assert response.json()["error"]["code"] == "model_not_available"


def test_discover_splits_the_mock_file_into_four_labeled_topics(client: TestClient) -> None:
    response = client.post(
        "/api/topics/discover",
        files={"file": ("topic_comments_100.csv", TOPIC_COMMENTS_FILE.read_bytes(), "text/csv")},
    )

    assert response.status_code == 200
    body = response.json()
    assert body["total"] == 100
    assert [topic["label"] for topic in body["topics"]] == [
        "Video Quality",
        "Price Discussion",
        "Negative Reactions",
        "Content Feedback",
    ]
    assert {topic["comment_count"] for topic in body["topics"]} == {25}
