from fastapi.testclient import TestClient

EXPECTED_PATHS = {
    "/api/health",
    "/api/toxicity/models",
    "/api/toxicity/analyze",
    "/api/toxicity/batch",
    "/api/topics/models",
    "/api/topics/discover",
}


def test_health_reports_ok(client: TestClient) -> None:
    response = client.get("/api/health")

    assert response.status_code == 200
    assert response.json()["status"] == "ok"


def test_swagger_ui_is_served_under_api_prefix(client: TestClient) -> None:
    response = client.get("/api/docs")

    assert response.status_code == 200
    assert "swagger" in response.text.lower()


def test_openapi_schema_documents_every_endpoint(client: TestClient) -> None:
    schema = client.get("/api/openapi.json").json()

    assert set(schema["paths"]) >= EXPECTED_PATHS


def test_openapi_schema_documents_the_error_envelope(client: TestClient) -> None:
    schema = client.get("/api/openapi.json").json()

    assert "ErrorResponse" in schema["components"]["schemas"]
    analyze_responses = schema["paths"]["/api/toxicity/analyze"]["post"]["responses"]
    assert {"200", "400", "422", "500"} <= set(analyze_responses)


def test_unknown_route_uses_the_error_envelope(client: TestClient) -> None:
    response = client.get("/api/does-not-exist")

    assert response.status_code == 404
    assert response.json()["error"]["code"] == "not_found"


def test_cors_allows_configured_origin(client: TestClient) -> None:
    response = client.options(
        "/api/health",
        headers={"Origin": "http://localhost:5173", "Access-Control-Request-Method": "GET"},
    )

    assert response.headers["access-control-allow-origin"] == "http://localhost:5173"
