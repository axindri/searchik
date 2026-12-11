from fastapi import APIRouter, Depends, Query
from sqlalchemy.ext.asyncio import AsyncSession

from searchik.api.deps import get_current_user
from searchik.db import get_db
from searchik.models import User
from searchik.schemas.topics import TopicCreate, TopicOut, TopicRunOut, TopicUpdate
from searchik.services import topics as topics_service

router = APIRouter(prefix="/api/topics", tags=["topics"])


@router.get("", response_model=list[TopicOut])
async def list_topics(
    db: AsyncSession = Depends(get_db),
    user: User = Depends(get_current_user),
) -> list[TopicOut]:
    items = await topics_service.list_topics(db, user)
    return [TopicOut.model_validate(item) for item in items]


@router.post("", response_model=TopicOut, status_code=201)
async def create_topic(
    body: TopicCreate,
    db: AsyncSession = Depends(get_db),
    user: User = Depends(get_current_user),
) -> TopicOut:
    topic = await topics_service.create_topic(db, user, body)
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
