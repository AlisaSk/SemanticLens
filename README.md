# SemanticLens

Toxicity detection and topic discovery for comments. Semester project of the **Enjoyers** team (MLE, CTU FEL).

Users can check a single comment for six toxicity categories, upload a CSV file with up to 1,000 comments, download the scored results, and (next stage) explore discussion topics on an interactive 2D map.

## Documentation

The wiki is the source of truth for the project documentation:

- [Use cases and requirements](https://gitlab.fel.cvut.cz/B261_BECM33MLE/enjoyers/-/wikis/Use-Cases)
- [Git flow](https://gitlab.fel.cvut.cz/B261_BECM33MLE/enjoyers/-/wikis/Git-Flow)
- [Team](https://gitlab.fel.cvut.cz/B261_BECM33MLE/enjoyers/-/wikis/Team)
- [API](https://gitlab.fel.cvut.cz/B261_BECM33MLE/enjoyers/-/wikis/API)
- [Architecture](https://gitlab.fel.cvut.cz/B261_BECM33MLE/enjoyers/-/wikis/Architecture)

The page sources are kept in [docs/wiki](docs/wiki). The GitLab wiki is a separate git repository, so the pages are pushed to it with `task wiki:publish` (`task wiki:preview` shows what would change without pushing). The original report and slides are in [docs](docs).

## Requirements

| Tool | Needed for | Install |
|------|-----------|---------|
| [Task](https://taskfile.dev) | Running every command below | see next section |
| [Docker](https://docs.docker.com/get-docker/) with Compose | `task up` | Docker Desktop or Docker Engine |
| [uv](https://docs.astral.sh/uv/) | Backend (installs Python 3.12 itself) | `brew install uv` or `curl -LsSf https://astral.sh/uv/install.sh \| sh` |
| [Node.js](https://nodejs.org) 22+ | Frontend | `brew install node` or from nodejs.org |

You need only Task and Docker to run the app. uv and Node.js are for local development.

### Installing Task

Pick one:

```bash
# macOS / Linux with Homebrew
brew install go-task

# Windows
winget install Task.Task
# or: scoop install task

# Linux (snap)
sudo snap install task --classic

# Any system with Node.js
npm install -g @go-task/cli

# Any Unix shell: installs to ~/.local/bin (make sure it is in your PATH)
sh -c "$(curl --location https://taskfile.dev/install.sh)" -- -d -b ~/.local/bin
```

Check it with `task --version`. Other options are listed in the [Task installation guide](https://taskfile.dev/installation/).

## Run with Docker

```bash
task up
```

- App: http://localhost:8080
- Swagger UI: http://localhost:8080/api/docs

Stop it with `Ctrl+C` or `task down`. Use `task up:detached` to run in the background and `task logs` to follow the logs.

## Run locally for development

```bash
task install   # backend and frontend dependencies
task dev       # backend on :8000 and frontend on :5173 with auto-reload
```

- App: http://localhost:5173 (the dev server proxies `/api` to the backend)
- Swagger UI: http://localhost:8000/api/docs (or just run `task swagger` to open it)

To run only one side: `task backend:dev` or `task frontend:dev`.

## Tasks

Run `task` to list everything. The common ones:

| Command | What it does |
|---------|--------------|
| `task install` | Install backend and frontend dependencies |
| `task dev` | Run backend and frontend with auto-reload |
| `task swagger` | Open Swagger UI in the browser (starts the backend if it is not running) |
| `task test` | Run all tests |
| `task check` | Lint, type-check and test both apps |
| `task format` | Auto-format the code |
| `task up` / `task down` | Start / stop the Docker stack |
| `task openapi` | Re-export `docs/api/openapi.json` |
| `task wiki:preview` / `task wiki:publish` | Show / push `docs/wiki` pages to the GitLab wiki |
| `task clean` | Remove caches, build output and installed dependencies |
| `task backend:test -- -k analyze` | Run a subset of backend tests |
| `task backend:test:one -- tests/core/test_app.py::test_health_reports_ok` | Run one backend test |
| `task frontend:test:one -- src/core/http/FetchApiClient.test.ts` | Run one frontend test file |
| `task frontend:install:fresh` | Reinstall `node_modules` from scratch |

Backend and frontend tasks are also available from their own folders (`backend/Taskfile.yml`, `frontend/Taskfile.yml`) under the `backend:` and `frontend:` prefixes.

## Project structure

```
backend/    FastAPI modular monolith (clean architecture per feature)
frontend/   React + TypeScript (Vite), domain / data / presentation layers
mock/       Shared mock files, e.g. a 100-comment CSV for the topic demo
docs/       Wiki sources, API schema, report and slides
Taskfile.yml, docker-compose.yml
```

Details are on the [Architecture](https://gitlab.fel.cvut.cz/B261_BECM33MLE/enjoyers/-/wikis/Architecture) page.

## Configuration

Backend settings come from environment variables; see [backend/.env.example](backend/.env.example). For example, `TOXICITY_DEFAULT_MODEL=dummy` changes the default toxicity model. Frontend settings are in [frontend/.env.example](frontend/.env.example).

The first demo runs on deterministic **mock models**. Real models are added behind the same interfaces later. To try topic discovery, open the **Topic Discovery** tab and upload [mock/topic_comments_100.csv](mock/topic_comments_100.csv).

## Contributing

Follow the [git flow](https://gitlab.fel.cvut.cz/B261_BECM33MLE/enjoyers/-/wikis/Git-Flow): branches `fea/ENJ-<name>` and `fix/ENJ-<name>`, no direct merges into `main` or `dev`, no force pushes.

Write the domain first, then the tests, then the implementation. Run `task check` before opening a merge request.
