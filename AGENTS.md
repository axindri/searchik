# Agent guide (searchik)

Project conventions for Cursor and other coding agents.

## Standards (read before large changes)

| Area | Document |
|------|----------|
| Backend (Python, FastAPI, uv) | [backend/STANDARD.md](backend/STANDARD.md) |
| Frontend (React, shadcn/ui) | [frontend/STANDARD.md](frontend/STANDARD.md) |

## Cursor rules

Auto-attached by file path (see `.cursor/rules/`):

- `backend.mdc` — when editing `backend/**`
- `frontend.mdc` — when editing `frontend/**`

## Repo map

- `backend/` — API (`searchik` package), `uv.lock`
- `frontend/` — Vite SPA, `components.json` for shadcn
- `worker/` — Docker image for background processes (copies `backend/`)
- `docker-compose.yml` — `postgres`, `backend`, `worker`, `analytics-worker`, `frontend`, `nginx`; env from `.env` only
- `.env.example` — template for local/docker env

### Backend packages (active)

Feature folders under `src/searchik/`: `auth/`, `topics/`, `feedback/`, `analytics/`. External IO: `telegram/`, `yandex/`. CLI: `worker/` (topic ticks), `analytics/` (admin reports). Entry: `main.py`.

Do **not** add a second layering stack (`application/`, `domain/`, duplicate `adapters/`) — use the feature-folder layout from [backend/STANDARD.md](backend/STANDARD.md).

### Frontend features (active)

`features/topics`, `features/feedback`, `features/layout`, `features/session`, `features/onboarding`. Global feedback UI: `FeedbackProvider` in `App.tsx`. No legacy `features/themes/`.

## Language

- Chat with user: **Russian**
- Code comments and backend user-facing API errors: **English** (unless existing module uses otherwise)
- UI strings: `frontend/src/shared/config/copy.ts` (**Russian**)
- Mobile type & button heights: `frontend/src/app/globals.css` tokens + [frontend/STANDARD.md](frontend/STANDARD.md#mobile-touch-targets--controls)