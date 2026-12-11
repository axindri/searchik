from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from searchik.adapters.fastapi.auth import router as auth_router
from searchik.adapters.fastapi.topics import router as topics_router
from searchik.core.logger import get_logger, setup_logging
from searchik.db import init_db

logger = get_logger(__name__)


@asynccontextmanager
async def lifespan(_app: FastAPI):
    setup_logging()
    logger.info("Starting searchik")
    await init_db()
    yield
    logger.info("Stopping searchik")


app = FastAPI(title="searchik", version="0.1.0", lifespan=lifespan)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
app.include_router(auth_router)
app.include_router(topics_router)


@app.get("/api/health")
async def health() -> dict[str, str]:
    return {"status": "ok"}
