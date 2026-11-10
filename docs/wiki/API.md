# API

All endpoints live under `<host>/api/<endpoint>`. The browser always talks to the same origin: the Vite dev server (development) or nginx (Docker) forwards `/api` to the backend.

- Swagger UI: `<host>/api/docs`
- ReDoc: `<host>/api/redoc`
- OpenAPI schema: `<host>/api/openapi.json`, also committed as [`docs/api/openapi.json`](../api/openapi.json). Regenerate it with `task openapi`.

## Conventions

- JSON in and out, except file uploads, which use `multipart/form-data`.
- Field names are `snake_case`. Enum values are lowercase strings.
- Scores are probabilities in the range `0..1`.
- Row numbers are 1-based and do not count the CSV header.
- The `model` field is optional. When omitted, the server default is used.

## Errors

Every error, including framework errors such as unknown routes and invalid request bodies, uses one shape:

```json
{
  "error": {
    "code": "missing_column",
    "message": "The file must have a 'comment_text' column in the first row.",
    "details": { "expected": "comment_text", "found": ["id", "text"] }
  }
}
```

`message` is written in plain language and can be shown to the user. Clients should branch on `code`.

| Code | HTTP | When |
|------|------|------|
| `empty_comment` | 422 | The comment is empty or only whitespace |
| `empty_batch` | 422 | The CSV has a header but no rows |
| `empty_comment_rows` | 422 | Some rows have no comment text (`details.rows`) |
| `too_many_comments` | 422 | More than 1,000 comments (`details.actual`, `details.limit`) |
| `invalid_csv` | 422 | The file is empty, not UTF-8 or not parseable as CSV |
| `missing_column` | 422 | No `comment_text` column (`details.expected`, `details.found`) |
| `no_usable_topics` | 422 | The model could not produce usable topics |
| `request_validation_failed` | 422 | Malformed request, for example a missing field or unknown model name |
| `model_not_available` | 400 | The model exists but is not enabled on this server |
| `not_found` | 404 | Unknown route |
| `analysis_failed` | 500 | The model failed; the user can retry |
| `internal_error` | 500 | Unexpected server error |

## Endpoints

### `GET /api/health`

```json
{ "status": "ok", "version": "0.1.0" }
```

### `GET /api/toxicity/models`

Lists every known model, including planned ones. The UI shows models with `is_available: false` as inactive "coming soon" entries and lets the user choose only available ones. When a model is implemented and registered on the backend it becomes available without any frontend change.

```json
{
  "default": "mock",
  "models": [
    { "kind": "mock", "label": "Mock (demo)", "description": "Keyword-based demo model...", "is_available": true },
    { "kind": "dummy", "label": "Dummy baseline", "description": "Ignores the text...", "is_available": true },
    { "kind": "tfidf_logreg", "label": "TF-IDF + Logistic Regression", "description": "...", "is_available": false },
    { "kind": "distilbert", "label": "DistilBERT (fine-tuned)", "description": "...", "is_available": false }
  ]
}
```

Requesting a model that is not available returns `400 model_not_available`.

### `POST /api/toxicity/analyze` (UC-1)

Request:

```json
{ "text": "You are such an idiot!", "model": "mock" }
```

Response `200`:

```json
{
  "model": "mock",
  "analysis": {
    "text": "You are such an idiot!",
    "is_toxic": true,
    "overall_score": 0.9,
    "scores": {
      "toxic": 0.9,
      "severe_toxic": 0.0047,
      "obscene": 0.0016,
      "threat": 0.0389,
      "insult": 0.9,
      "identity_hate": 0.0329
    }
  }
}
```

`overall_score` is the highest category score. `is_toxic` is true when it is at least `0.5`.

### `POST /api/toxicity/batch` (UC-2)

`multipart/form-data` fields:

| Field | Type | Required | Notes |
|-------|------|----------|-------|
| `file` | file | yes | UTF-8 CSV with a `comment_text` column, at most 1,000 comments. Other columns are ignored. |
| `model` | string | no | Model to use |

Response `200`:

```json
{
  "model": "mock",
  "total": 2,
  "toxic_count": 1,
  "results": [
    { "row": 1, "text": "Great video", "is_toxic": false, "overall_score": 0.06, "scores": { "...": 0 } },
    { "row": 2, "text": "I will kill you", "is_toxic": true, "overall_score": 0.9, "scores": { "...": 0 } }
  ]
}
```

Each `scores` object has the same six fields as in the single-comment response. The result CSV for download (FR-6) is built by the frontend from `results`: columns `comment_text`, the six categories, `is_toxic`.

### `GET /api/topics/models`

Same shape as `/api/toxicity/models`. Known kinds: `mock`, `tfidf_kmeans`, `sbert_kmeans`, `bertopic`; only `mock` is implemented for now.

### `POST /api/topics/discover` (UC-3)

Same `multipart/form-data` fields and validation as `/api/toxicity/batch`.

Response `200`:

```json
{
  "model": "mock",
  "total": 40,
  "topics": [
    { "id": 0, "label": "Video Quality", "keywords": ["camera", "sound", "editing"], "comment_count": 12, "share": 0.3 }
  ],
  "points": [
    { "row": 1, "text": "Great camera", "topic_id": 0, "x": -0.42, "y": 0.55 }
  ]
}
```

`points` holds one entry per comment, positioned on the 2D map. `topic_id` references an entry of `topics`.
