from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from searchik.auth.router import router as auth_router
from searchik.auth.seed import ensure_debug_user
from searchik.config import get_settings
from searchik.logging import get_logger, setup_logging
from searchik.database import init_db
from searchik.feedback.router import router as feedback_router
from searchik.admin.router import router as admin_router
from searchik.topics.router import router as topics_router

logger = get_logger(__name__)

_settings = get_settings()
_app_kwargs: dict = {"title": "searchik", "version": "0.1.0"}
if not _settings.debug:
    _app_kwargs["openapi_url"] = None


@asynccontextmanager
async def lifespan(_app: FastAPI):
    setup_logging()
    logger.info("Starting searchik")
    await init_db()
    await ensure_debug_user()
    yield
    logger.info("Stopping searchik")


app = FastAPI(**_app_kwargs, lifespan=lifespan)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
app.include_router(auth_router)
app.include_router(topics_router)
app.include_router(feedback_router)
app.include_router(admin_router)


@app.get("/api/health")
async def health() -> dict[str, str]:
    return {"status": "ok"}