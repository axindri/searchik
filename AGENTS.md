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

- `backend/` — API + domain (`searchik` package), `uv.lock`
- `frontend/` — Vite SPA, `components.json` for shadcn
- `worker/` — background jobs (same backend deps)
- `docker-compose.yml` — services; env from `.env` only
- `.env.example` — template for local/docker env

## Language

- Chat with user: **Russian**
- Code comments and backend user-facing API errors: **English** (unless existing module uses otherwise)
- UI strings: `frontend/src/shared/config/copy.ts` (**Russian**)