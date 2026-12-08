# Architecture

SemanticLens is a client-server application: a React frontend and a Python FastAPI backend. The backend is a **modular monolith**, so ML modules can be developed independently while the system stays easy to test and deploy.

```
frontend/  React + TypeScript (Vite)
backend/   FastAPI
docs/      wiki sources, report, API schema
```

## Backend

Features live in `backend/app/modules/<feature>/`. Each feature has four layers, and dependencies point inward:

| Layer | Contains | May depend on |
|-------|----------|---------------|
| `domain` | Entities, rules, errors, ports (interfaces) | Nothing |
| `application` | Use cases | Domain |
| `infrastructure` | Concrete implementations: ML models, CSV reader | Domain, application |
| `presentation` | FastAPI routers, request/response schemas, mappers | Application, domain |

Modules:

- `comment_input`: shared rules for comment text and CSV files (the 1,000-comment limit, the `comment_text` column).
- `toxicity`: single and batch toxicity analysis.
- `topics`: topic discovery.
- `health`: health check.

`app/core` is the composition root: settings, the dependency container that wires use cases to implementations, and the error handlers. `app/shared` holds the building blocks shared by modules (`StrategyRegistry`, the base error type).

### Choosing an ML model (strategy pattern)

Every model implements a small interface (`ToxicityModel.predict`, `TopicModel.discover`). A `StrategyRegistry` maps a model kind (an enum) to an implementation. The request may name a model; otherwise the configured default is used. Use cases never import a concrete model.

To add a model:

1. Add a value to the module's model-kind enum (`ToxicityModelKind`, `TopicModelKind`).
2. Implement the port in `infrastructure/models/`.
3. Register it in the module's `registry_factory.py`.
4. Add a test for it. No use case or router changes are needed.

Planned models are already listed in the model-kind enum and described in `*_MODEL_INFOS`, so the UI shows them as "coming soon" until a factory is registered. Which implemented models are enabled (all by default) and which one is the default is controlled by environment variables (see `backend/.env.example`).

The mock models are deterministic, so the demo and tests are repeatable. They are replaced by trained models in the second stage.

The mock topic model assigns each comment to one of four fixed themes (Video Quality, Price Discussion, Negative Reactions, Content Feedback) by trigger words, so the files in `mock/` produce meaningful clusters. Comments without trigger words are spread by a stable hash.

The mock toxicity model is keyword-based and uses regular expressions (`KeywordMatcher`), so common obfuscations are detected too: masks (`f*ck`, `f**k`), leet spelling (`sh!t`, `1d10t`, `@ss`), repeated letters (`fuuuck`), separators (`f.u.c.k`) and common suffixes (`fucking`). It matches whole words only (`class` is not flagged), ignores matches made only of mask characters, and does not detect words split by spaces (`f u c k`). To add a word, put it in `KEYWORDS` in `mock_model.py` (lowercase letters only).

## Frontend

Features live in `frontend/src/features/<feature>/` and are split into three layers:

| Layer | Contains |
|-------|----------|
| `domain` | Entities, the repository interface, use cases, rules. No framework or HTTP code. |
| `data` | API DTOs, mappers to domain entities, the repository implementation |
| `presentation` | React components and hooks |

The model dropdown next to each run button is built from `GET /api/<feature>/models`. Planned models are shown as inactive "Coming soon" entries and become selectable as soon as the backend reports them as available, with no frontend change. The chosen model is kept while the user switches tabs.

`src/core` has the HTTP client (`ApiClient` interface, `FetchApiClient` implementation) and the shared `AppError` / `ErrorCode`. `src/app` wires dependencies (`createAppDependencies`) and exposes them to components through React context. Components call use cases and never the HTTP client directly.

### React (Vite) instead of Next.js

We chose a plain React single-page app built with Vite:

- The backend is a separate FastAPI service, so we do not need server-side rendering or Next.js API routes.
- The app is a tool behind a single screen, not a public content site, so SEO is not a concern.
- Vite starts faster and has less configuration. The production build is static files served by nginx, which also proxies `/api` to the backend.
- The report already states React.

## Testing

Tests come before implementation, on both sides:

1. Write the domain (entities, ports, errors).
2. Write tests against it.
3. Implement the code, or a mock, until the tests pass.

Backend tests mirror the module layout in `backend/tests/` (pytest). Frontend tests sit next to the code (`*.test.ts`, Vitest and Testing Library).

## Planned

- Real models behind the existing ports (TF-IDF + Logistic Regression, Sentence Transformers + K-Means, optionally DistilBERT and BERTopic).
- Training and evaluation pipelines per ML task, with MLflow tracking.
- Data drift demonstration with Evidently.
- GitLab CI for tests and builds.
