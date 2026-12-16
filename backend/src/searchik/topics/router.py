from __future__ import annotations

from fastapi import APIRouter, Query, status

from searchik.logging import get_logger
from searchik.dependencies import (
    AppClock,
    AppNotifier,
    AppSearch,
    CurrentUser,
    FormatFoundFn,
    FormatUpdateFn,
    TopicRepo,
    UserRepo,
)
from searchik.entities import Topic
from searchik.exceptions import DomainError, http_from_domain
from searchik.topics import service as topics_service
from searchik.topics.schemas import (
    TopicCreate,
    TopicNotifyOut,
    TopicNotifyRequest,
    TopicOut,
    TopicPreviewOut,
    TopicPreviewRequest,
    TopicRunOut,
    TopicUpdate,
)

logger = get_logger(__name__)

router = APIRouter(prefix="/api/topics", tags=["topics"])


def _topic_out(topic: Topic) -> TopicOut:
    return TopicOut.model_validate(topic, from_attributes=True)


@router.get("", response_model=list[TopicOut])
async def list_topics(
    user: CurrentUser,
    topic_repo: TopicRepo,
) -> list[TopicOut]:
    items = await topics_service.list_topics(topic_repo, user)
    return [_topic_out(item) for item in items]


@router.post("/preview", response_model=TopicPreviewOut)
async def preview_topic(
    body: TopicPreviewRequest,
    user: CurrentUser,
    search: AppSearch,
) -> TopicPreviewOut:
    try:
        result = await topics_service.find_now(
            search=search,
            prompt=body.prompt,
            with_conclusions=body.with_conclusions,
            with_sources=body.with_sources,
            with_emojis=body.with_emojis,
        )
    except DomainError as exc:
        logger.exception("Preview search failed user_id=%s", user.id)
        raise http_from_domain(exc) from exc
    return TopicPreviewOut(snapshot=result.snapshot, notified=result.notified)


@router.post("/notify", response_model=TopicNotifyOut)
async def notify_topic_text(
    body: TopicNotifyRequest,
    user: CurrentUser,
    notifier: AppNotifier,
    format_found: FormatFoundFn,
) -> TopicNotifyOut:
    try:
        await topics_service.send_found_text(
            notifier=notifier,
            user=user,
            prompt=body.prompt,
            text=body.text,
            format_found=format_found,
        )
    except DomainError as exc:
        raise http_from_domain(exc) from exc
    return TopicNotifyOut(notified=True)


@router.post("", response_model=TopicOut, status_code=status.HTTP_201_CREATED)
async def create_topic(
    body: TopicCreate,
    user: CurrentUser,
    topic_repo: TopicRepo,
    search: AppSearch,
    notifier: AppNotifier,
    clock: AppClock,
    format_found: FormatFoundFn,
) -> TopicOut:
    try:
        topic = await topics_service.create_topic(
            topic_repo=topic_repo,
            search=search,
            notifier=notifier,
            clock=clock,
            user=user,
            prompt=body.prompt,
            interval_hours=body.interval_hours,
            initial_snapshot=body.initial_snapshot,
            with_conclusions=body.with_conclusions,
            with_sources=body.with_sources,
            with_emojis=body.with_emojis,
            category_tag=body.category_tag,
            format_found=format_found,
        )
    except DomainError as exc:
        raise http_from_domain(exc) from exc
    return _topic_out(topic)


@router.post("/{topic_id}/run-now", response_model=TopicOut)
async def run_topic_now(
    topic_id: int,
    user: CurrentUser,
    topic_repo: TopicRepo,
    user_repo: UserRepo,
    search: AppSearch,
    notifier: AppNotifier,
    clock: AppClock,
    format_update: FormatUpdateFn,
) -> TopicOut:
    try:
        topic = await topics_service.run_topic_now(
            topic_repo=topic_repo,
            user_repo=user_repo,
            search=search,
            notifier=notifier,
            clock=clock,
            user_id=user.id,
            topic_id=topic_id,
            format_update=format_update,
        )
    except DomainError as exc:
        raise http_from_domain(exc) from exc
    return _topic_out(topic)


@router.post("/{topic_id}/send-snapshot", response_model=TopicOut)
async def send_topic_snapshot(
    topic_id: int,
    user: CurrentUser,
    topic_repo: TopicRepo,
    notifier: AppNotifier,
    format_found: FormatFoundFn,
) -> TopicOut:
    try:
        topic = await topics_service.send_topic_snapshot(
            topic_repo=topic_repo,
            notifier=notifier,
            user=user,
            topic_id=topic_id,
            format_found=format_found,
        )
    except DomainError as exc:
        raise http_from_domain(exc) from exc
    return _topic_out(topic)


@router.patch("/{topic_id}", response_model=TopicOut)
async def update_topic(
    topic_id: int,
    body: TopicUpdate,
    user: CurrentUser,
    topic_repo: TopicRepo,
    clock: AppClock,
) -> TopicOut:
    payload = body.model_dump(exclude_unset=True)
    category_kw: dict = {}
    if "category_tag" in payload:
        category_kw["category_tag"] = payload["category_tag"]
    try:
        topic = await topics_service.update_topic(
            topic_repo=topic_repo,
            clock=clock,
            user=user,
            topic_id=topic_id,
            prompt=payload.get("prompt"),
            interval_hours=payload.get("interval_hours"),
            is_active=payload.get("is_active"),
            with_conclusions=payload.get("with_conclusions"),
            with_sources=payload.get("with_sources"),
            with_emojis=payload.get("with_emojis"),
            **category_kw,
        )
    except DomainError as exc:
        raise http_from_domain(exc) from exc
    return _topic_out(topic)


@router.delete("/{topic_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_topic(
    topic_id: int,
    user: CurrentUser,
    topic_repo: TopicRepo,
) -> None:
    try:
        await topics_service.delete_topic(topic_repo, user, topic_id)
    except DomainError as exc:
        raise http_from_domain(exc) from exc


@router.get("/{topic_id}/runs", response_model=list[TopicRunOut])
async def list_topic_runs(
    topic_id: int,
    user: CurrentUser,
    topic_repo: TopicRepo,
    limit: int = Query(default=20, ge=1, le=100),
) -> list[TopicRunOut]:
    try:
        runs = await topics_service.list_topic_runs(
            topic_repo, user, topic_id, limit=limit
        )
    except DomainError as exc:
        raise http_from_domain(exc) from exc
    return [TopicRunOut.model_validate(run, from_attributes=True) for run in runs]