# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project

SemanticLens: ML web app for toxicity detection (six Jigsaw categories) and topic discovery on comments. Semester project of team Enjoyers (CTU FEL, MLE course). Requirements, use cases (UC-1 single comment, UC-2 CSV batch, UC-3 topics) and the API contract are in `docs/wiki/` and `docs/SemanticLens_report.pdf`. The first demo runs on **mock models**; real models (TF-IDF + LogReg, Sentence Transformers + K-Means, MLflow, Evidently) come in the second stage.

## Commands

All commands go through [Task](https://taskfile.dev). Root `Taskfile.yml` includes `backend/` and `frontend/` taskfiles under the `backend:` and `frontend:` prefixes.

```bash
task install            # uv sync + npm ci
task dev                # backend :8000 + frontend :5173 (Vite proxies /api)
task check              # lint + typecheck + tests for both apps
task up                 # whole stack in Docker, app on :8080, Swagger on /api/docs
task swagger            # open Swagger UI; starts the backend first if :8000 is not up (scripts/swagger.py)
task openapi            # re-export docs/api/openapi.json (do this after API changes)
task wiki:preview       # dry run: what would change in the GitLab wiki (publish = task wiki:publish, pushes!)

task backend:test -- -k analyze                                        # filter tests
task backend:test:one -- tests/core/test_app.py::test_health_reports_ok  # single test
task frontend:test:one -- src/core/http/FetchApiClient.test.ts         # single test file
```

Backend tools: `uv`, ruff (line length 100), mypy strict. Frontend: npm, Vitest, ESLint, Prettier. Run `task` from the repo root.

## Architecture

Two apps in one repo: `backend/` (FastAPI modular monolith) and `frontend/` (React + TypeScript on Vite, deliberately not Next.js). Every API route is under `/api`. In dev, Vite proxies `/api`; in Docker, nginx does (`BACKEND_URL`), so the frontend always uses the relative base URL `/api`.

### Backend (`backend/app`)

Feature modules in `modules/<feature>/` with layers `domain` → `application` → `infrastructure` / `presentation` (dependencies point inward; domain has no framework imports).

- `comment_input`: shared validation for comments and CSV files (`comment_text` column, 1,000-comment limit). `toxicity` and `topics` both use it, so batch and topic uploads fail identically.
- `mock/` (repo root) holds shared sample files. `mock/topic_comments_100.csv` has an `expected_topic` ground-truth column; a backend test requires the mock topic model to reproduce it, so update the file and the mock triggers together.
- `core/container.py` is the composition root: the only place that wires use cases to concrete models. Routers get use cases through `request.app.state.container`. `create_app(settings, container)` accepts overrides, which tests use to inject failing models.
- **Strategy pattern for ML models**: models implement a port (`ToxicityModel.predict`, `TopicModel.discover`). `shared/domain/strategy.py::StrategyRegistry` maps a `*ModelKind` enum to an implementation; the request may name a model, otherwise the configured default is used. To add a model: add an enum value, implement the port in `infrastructure/models/`, register it in that module's `registry_factory.py`. No use case or router changes. Planned models belong in the same enum and in `*_MODEL_INFOS` (domain) without a factory: `GET /api/<feature>/models` lists them with `is_available: false`. Default enabled models are the ones that have a factory, so a new model needs no settings change.
- The backend has no `__init__.py` files on purpose (namespace packages). pytest runs with `--import-mode=importlib` and mypy with `explicit_package_bases`; keep both if you touch `pyproject.toml`. Do not recreate the empty files.
- Settings (`core/config.py`) come from env vars (default and enabled models per module, CORS). List values are JSON strings.
- **One error envelope** `{"error": {"code", "message", "details"}}` for everything, including framework 404/422 (`core/error_handlers.py`). Domain errors subclass `DomainError` with an `ErrorCode`; the code→HTTP status map is in `error_handlers.py`. Adding an error means: `ErrorCode` value, error class, status mapping, and the same code in the frontend `ErrorCode` enum.
- Model failures are wrapped into `AnalysisFailedError` by `guarded_model_call`; keep new use cases going through it.
- Endpoints are sync `def` on purpose, so future CPU-bound models run in FastAPI's threadpool instead of blocking the event loop.

### Frontend (`frontend/src`)

Feature folders (`features/<feature>/`) split into `domain` (entities, repository interface, use cases, rules; no React or HTTP), `data` (DTOs, mappers, API repository), `presentation` (components, hooks). `core/http` is a hand-written client (`ApiClient` interface, `FetchApiClient`) that converts the backend error envelope into `AppError`. Model ids are opaque strings from `/models` (`ModelKind = string`); the model dropdown (`ModelSelect`, `useModelSelection`) shows unavailable ones as "Coming soon", so adding a backend model needs no frontend change. Toxicity single and batch share one selection (owned by `ToxicityPage`), topics has its own. Dependencies are built in `app/createAppDependencies.ts` and reach components through context (`useDependencies`); components call use cases, never the HTTP client. `@/` aliases `src/`. Both screens exist: toxicity (single/batch) and topic discovery (SVG map in `features/topics/presentation`, coordinates are normalized by `mapProjection.ts`, so real model output of any scale works). CSV validation, tabs, the upload form and error box are shared in `src/shared`. Tab content is rendered through `TabPanel`, which stays mounted and only sets `hidden`, so typed text, chosen files and results survive tab switches; do not switch to conditional rendering. The tab highlight is one `.tabs-indicator` positioned by CSS from `--tab-count` and `--active-index` (no measuring), and panels fade in via a CSS animation on `.tab-panel:not([hidden])`; both are disabled for `prefers-reduced-motion`. The file input is visually hidden and replaced by a styled English button (`CsvUploadForm`), so the label never depends on the browser locale. The page background is a canvas particle network (`shared/presentation/background`; pure simulation in `networkSimulation.ts`, honors `prefers-reduced-motion`); it relies on `:root` having no `background`, otherwise `body` paints over it. The result CSV for download is generated in the browser by `BuildBatchCsvUseCase`.

## Working agreements

- **Test-first order**: domain code (entities, ports, errors) → tests → implementation or mock. Backend tests mirror module layout under `backend/tests/`; frontend tests sit next to the code.
- Code and comments in English; few comments. Docs, wiki and README are English too.
- Code style: decompose aggressively. Split a file over 330 lines and keep functions short and readable. No anti-patterns (singletons only with a good reason). Full, short, meaningful names, no abbreviations. Prefer early returns over `else` and deep nesting (`if (!condition) return`). Use enums instead of string/number literals.
- Git flow: `main` and `dev`; feature branches `fea/ENJ-<name>`, fixes `fix/ENJ-<name>`; no direct merges, no force pushes, resolve conflicts without rebase.
- **Git rules for Claude**: never add co-authors or attribution lines to commits or PRs, and always ask the user before running `git commit`. `.claude/settings.json` enforces both (empty attribution, plus `.claude/hooks/confirm-git-commit.sh` forces a confirmation prompt on every commit).
- API changes: update the routers/schemas, run `task openapi`, and update `docs/wiki/API.md`.
