from __future__ import annotations

from fastapi import APIRouter, Depends, status
from sqlalchemy.ext.asyncio import AsyncSession

from searchik.database import get_db
from searchik.dependencies import CurrentUser
from searchik.exceptions import DomainError, http_from_domain
from searchik.feedback import service as feedback_service
from searchik.feedback.repository import SqlAlchemyFeedbackRepository
from searchik.feedback.schemas import FeedbackCreate, FeedbackOut, FeedbackPresetOut
from searchik.topics.repository import SqlAlchemyTopicRepository
router = APIRouter(prefix="/api/feedback", tags=["feedback"])


async def get_feedback_repo(
    db: AsyncSession = Depends(get_db),
) -> SqlAlchemyFeedbackRepository:
    return SqlAlchemyFeedbackRepository(db)


async def get_topic_repo_feedback(
    db: AsyncSession = Depends(get_db),
) -> SqlAlchemyTopicRepository:
    return SqlAlchemyTopicRepository(db)


@router.get("/presets", response_model=list[FeedbackPresetOut])
async def list_presets() -> list[FeedbackPresetOut]:
    items = await feedback_service.list_presets()
    return [FeedbackPresetOut(key=key, label=label) for key, label in items]


@router.post("", response_model=FeedbackOut, status_code=status.HTTP_201_CREATED)
async def create_feedback(
    body: FeedbackCreate,
    user: CurrentUser,
    feedback_repo: SqlAlchemyFeedbackRepository = Depends(get_feedback_repo),
    topic_repo: SqlAlchemyTopicRepository = Depends(get_topic_repo_feedback),
) -> FeedbackOut:
    try:
        row = await feedback_service.submit_feedback(
            feedback_repo=feedback_repo,
            topic_repo=topic_repo,
            user=user,
            topic_id=body.topic_id,
            is_freeform=body.is_freeform,
            preset_key=body.preset_key,
            message=body.message,
        )
    except DomainError as exc:
        raise http_from_domain(exc) from exc
    return FeedbackOut.model_validate(row, from_attributes=True)