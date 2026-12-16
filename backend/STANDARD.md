# Backend standard (searchik)

Canonical conventions for the Python API and worker. Agents and humans should follow this before changing `backend/`.

## Stack

- **Python** 3.15 (`requires-python` in `pyproject.toml`)
- **Package manager:** [uv](https://docs.astral.sh/uv/) — `uv sync`, `uv lock`, `uv run`
- **Framework:** FastAPI + Uvicorn
- **DB:** PostgreSQL, SQLAlchemy 2.x async (`asyncpg`)
- **Config:** `pydantic-settings` (`searchik.config.Settings`)
- **Lint:** Ruff (`E`, `F`, `I`, `UP`) on `src/`

## Layout (`src/searchik/`)

| Layer | Role |
|--------|------|
| `main.py` | App factory, lifespan, router mounts |
| `dependencies.py` | FastAPI `Depends` wiring to ports/adapters |
| `entities.py` | Domain dataclasses / light models |
| `exceptions.py` | `DomainError` → HTTP mapping helpers |
| `config.py` | Settings from env (no secrets in code) |
| `<feature>/router.py` | HTTP only: parse input, call service, map errors |
| `<feature>/service.py` | Use cases, orchestration |
| `<feature>/repository.py` | Persistence (SQLAlchemy) |
| `<feature>/models.py` | ORM tables |
| `<feature>/schemas.py` | Pydantic request/response DTOs |
| `<feature>/mappers.py` | ORM ↔ entity ↔ schema |
| `<feature>/ports.py` | Protocols (repository, notifier, search, clock) where needed |
| `<feature>/rules.py` | Pure domain rules / validation |
| `telegram/`, `yandex/` | Telegram + Yandex search implementations |
| `analytics/` | Admin analytics / feedback notify worker (`python -m searchik.analytics`) |
| `worker/` | Scheduled topic runs (`python -m searchik.worker`) |
| `auth/seed.py` | Debug user bootstrap when `DEBUG=true` (lifespan) |

**Do not** put business logic in routers or SQL in services. **Do not** import routers from services.

**Do not** add parallel package trees (`searchik.application`, `searchik.domain`, nested `adapters/` duplicates) — one feature module per capability (`topics/`, `feedback/`, …).

### Schema changes

`database.init_db()` runs `CREATE SCHEMA IF NOT EXISTS analytics`, then `create_all` for the public app tables and for `analytics.*` worker state. Fresh DB volume or image redeploy is expected when the schema changes; no inline `ALTER` bootstrapping.

### User-visible API errors

Comments and internal errors: **English**. Strings shown in the Telegram mini-app (`topics/rules.py`, some `ValidationError` messages) may be **Russian** — keep each module consistent; Telegram bot copy stays in `telegram/messages.py`.

## API

- Prefix: `/api/...` (see existing routers).
- Auth: header `X-Telegram-Init-Data`; debug init when `DEBUG=true`.
- Map domain failures with `http_from_domain` / `DomainError`, not raw exceptions in routers.
- Use appropriate HTTP status codes; `204` for empty DELETE bodies.

## Configuration & Docker

- Runtime env from `.env` (see repo `.env.example`). Docker Compose uses `env_file: .env` — do not duplicate variable lists in compose.
- Images: `backend/Dockerfile` — `uv sync --frozen --no-dev`, `python:3.15-slim`.
- Worker shares backend package (`worker/Dockerfile` copies `backend/`).

## Commands

```bash
cd backend
uv sync --extra dev
uv run pytest
uv run ruff check src
uv run uvicorn searchik.main:app --reload --host 0.0.0.0 --port 8000
```

After dependency changes: `uv lock` and commit `uv.lock`.

## Topic snapshots (LLM → UI / Telegram)

- **Model output:** canonical **Snapshot DSL** in `yandex/prompts.py` — lines `• [ДД.ММ.ГГГГ] факт с **bold**. Вывод: … — источник: https://…`. No Telegram MarkdownV2/HTML in LLM text (`*italic*`, `>`, tags break parsing).
- **Parse:** `topics/snapshot.py` (+ mirror `frontend/src/shared/lib/snapshot.ts`).
- **Telegram:** `telegram/messages.py` maps parsed items to Bot API [MarkdownV2](https://core.telegram.org/bots/api#formatting-options) (`escape_md`, links, blockquote for conclusions).
- **Admin analytics** markdown in `analytics/report.py` is unrelated to user snapshots.

## Style

- Type hints on public functions.
- Comments in **English** only.
- User-facing API error strings may be English; Telegram copy lives in `telegram/messages.py`.
- Prefer small, focused modules; extend existing feature folders rather than new top-level packages without reason.

## Tests

- `tests/` with pytest-asyncio (`asyncio_mode = auto`).
- Test behavior and domain rules; avoid testing framework wiring only.