import asyncio

from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.ext.asyncio import AsyncSession

from searchik.api.deps import get_current_user
from searchik.core.logger import get_logger
from searchik.core.settings import get_settings
from searchik.db import get_db
from searchik.models import User
from searchik.schemas.topics import (
    TopicCreate,
    TopicNotifyOut,
    TopicNotifyRequest,
    TopicOut,
    TopicPreviewOut,
    TopicPreviewRequest,
    TopicRunOut,
    TopicUpdate,
)
from searchik.services import topics as topics_service
from searchik.worker.runner import process_topic
from searchik.worker.telegram_notify import send_telegram_message
from searchik.worker.yandex import search_topic

logger = get_logger(__name__)

router = APIRouter(prefix="/api/topics", tags=["topics"])


@router.get("", response_model=list[TopicOut])
async def list_topics(
    db: AsyncSession = Depends(get_db),
    user: User = Depends(get_current_user),
) -> list[TopicOut]:
    items = await topics_service.list_topics(db, user)
    return [TopicOut.model_validate(item) for item in items]


@router.post("/preview", response_model=TopicPreviewOut)
async def preview_topic(
    body: TopicPreviewRequest,
    user: User = Depends(get_current_user),
) -> TopicPreviewOut:
    settings = get_settings()
    if not settings.yandex_api_key or not settings.yandex_folder_id:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Yandex API is not configured",
        )

    prompt = body.prompt.strip()
    try:
        snapshot = await asyncio.to_thread(search_topic, settings, prompt)
    except Exception as exc:
        logger.exception("Preview search failed user_id=%s", user.id)
        raise HTTPException(
            status_code=status.HTTP_502_BAD_GATEWAY,
            detail=f"Search failed: {exc}",
        ) from exc

    if not snapshot:
        raise HTTPException(
            status_code=status.HTTP_502_BAD_GATEWAY,
            detail="Empty search result",
        )

    notified = await send_telegram_message(
        settings.bot_token,
        user.telegram_id,
        f"Превью по теме:\n{prompt}\n\n{snapshot}",
    )
    return TopicPreviewOut(snapshot=snapshot, notified=notified)


@router.post("/notify", response_model=TopicNotifyOut)
async def notify_topic_text(
    body: TopicNotifyRequest,
    user: User = Depends(get_current_user),
) -> TopicNotifyOut:
    settings = get_settings()
    notified = await send_telegram_message(
        settings.bot_token,
        user.telegram_id,
        f"{body.prompt.strip()}\n\n{body.text.strip()}",
    )
    if not notified:
        raise HTTPException(
            status_code=status.HTTP_502_BAD_GATEWAY,
            detail="Failed to send Telegram message",
        )
    return TopicNotifyOut(notified=True)


@router.post("", response_model=TopicOut, status_code=201)
async def create_topic(
    body: TopicCreate,
    db: AsyncSession = Depends(get_db),
    user: User = Depends(get_current_user),
) -> TopicOut:
    topic = await topics_service.create_topic(db, user, body)
    settings = get_settings()
    if body.initial_snapshot and body.initial_snapshot.strip():
        message = (
            "Тема добавлена. Начальный снимок:\n\n"
            f"{topic.prompt}\n\n{body.initial_snapshot.strip()}"
        )
    else:
        message = (
            "Тема добавлена. Буду писать сюда, когда появится обновление.\n\n"
            f"{topic.prompt}"
        )
    sent = await send_telegram_message(
        settings.bot_token,
        user.telegram_id,
        message,
    )
    if not sent:
        logger.warning(
            "Topic created but welcome DM failed user_id=%s chat_id=%s",
            user.id,
            user.telegram_id,
        )
    return TopicOut.model_validate(topic)


@router.post("/{topic_id}/run-now", response_model=TopicOut)
async def run_topic_now(
    topic_id: int,
    db: AsyncSession = Depends(get_db),
    user: User = Depends(get_current_user),
) -> TopicOut:
    settings = get_settings()
    topic = await topics_service.get_user_topic_with_user(db, user, topic_id)
    await process_topic(db, settings, topic)
    topic.next_run_at = topics_service.compute_next_run_at(topic.interval_hours)
    await db.commit()
    await db.refresh(topic)
    return TopicOut.model_validate(topic)


@router.post("/{topic_id}/send-snapshot", response_model=TopicOut)
async def send_topic_snapshot(
    topic_id: int,
    db: AsyncSession = Depends(get_db),
    user: User = Depends(get_current_user),
) -> TopicOut:
    topic = await topics_service.get_user_topic(db, user, topic_id)
    snapshot = (topic.last_snapshot or "").strip()
    if not snapshot:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Snapshot is empty — run a check first",
        )
    settings = get_settings()
    sent = await send_telegram_message(
        settings.bot_token,
        user.telegram_id,
        f"Снимок по теме:\n{topic.prompt}\n\n{snapshot}",
    )
    if not sent:
        raise HTTPException(
            status_code=status.HTTP_502_BAD_GATEWAY,
            detail="Failed to send Telegram message",
        )
    return TopicOut.model_validate(topic)


@router.patch("/{topic_id}", response_model=TopicOut)
async def update_topic(
    topic_id: int,
    body: TopicUpdate,
    db: AsyncSession = Depends(get_db),
    user: User = Depends(get_current_user),
) -> TopicOut:
    topic = await topics_service.update_topic(db, user, topic_id, body)
    return TopicOut.model_validate(topic)


@router.delete("/{topic_id}", status_code=204)
async def delete_topic(
    topic_id: int,
    db: AsyncSession = Depends(get_db),
    user: User = Depends(get_current_user),
) -> None:
    await topics_service.delete_topic(db, user, topic_id)


@router.get("/{topic_id}/runs", response_model=list[TopicRunOut])
async def list_topic_runs(
    topic_id: int,
    limit: int = Query(default=20, ge=1, le=100),
    db: AsyncSession = Depends(get_db),
    user: User = Depends(get_current_user),
) -> list[TopicRunOut]:
    runs = await topics_service.list_topic_runs(db, user, topic_id, limit=limit)
    return [TopicRunOut.model_validate(run) for run in runs]
