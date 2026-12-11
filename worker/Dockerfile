FROM python:3.12-slim

WORKDIR /app

ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1 \
    PYTHONPATH=/app/src

COPY backend/pyproject.toml ./
COPY backend/src ./src

RUN pip install --no-cache-dir \
    "fastapi>=0.115.0" \
    "uvicorn[standard]>=0.32.0" \
    "sqlalchemy[asyncio]>=2.0.36" \
    "asyncpg>=0.30.0" \
    "pydantic-settings>=2.6.0" \
    "openai>=1.60.0" \
    "httpx>=0.28.0"

CMD ["python", "-m", "searchik.worker"]
