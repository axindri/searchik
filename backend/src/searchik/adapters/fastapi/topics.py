from __future__ import annotations

from collections.abc import Callable

from fastapi import APIRouter, Depends, Query, status

from searchik.adapters.fastapi.deps import (
    get_clock,
    get_current_user,
    get_format_found,
    get_format_update,
    get_notifier,
    get_search,
    get_topic_repo,
)
from searchik.adapters.fastapi.errors import http_from_domain
from searchik.application import process_topic as process_uc
from searchik.application import topics as topics_uc
from searchik.core.logger import get_logger
from searchik.domain.entities import User
from searchik.domain.errors import DomainError
from searchik.ports.clock import Clock
from searchik.ports.notifier import NotifierPort
from searchik.ports.repositories import TopicRepository
from searchik.ports.search import SearchPort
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

logger = get_logger(__name__)

router = APIRouter(prefix="/api/topics", tags=["topics"])


def _topic_out(topic) -> TopicOut:
    return TopicOut.model_validate(topic, from_attributes=True)


@router.get("", response_model=list[TopicOut])
async def list_topics(
    user: User = Depends(get_current_user),
    topic_repo: TopicRepository = Depends(get_topic_repo),
) -> list[TopicOut]:
    items = await topics_uc.list_topics(topic_repo, user)
    return [_topic_out(item) for item in items]


@router.post("/preview", response_model=TopicPreviewOut)
async def preview_topic(
    body: TopicPreviewRequest,
    user: User = Depends(get_current_user),
    search: SearchPort = Depends(get_search),
) -> TopicPreviewOut:
    try:
        result = await topics_uc.find_now(
            search=search,
            prompt=body.prompt,
            with_conclusions=body.with_conclusions,
            with_sources=body.with_sources,
        )
    except DomainError as exc:
        logger.exception("Preview search failed user_id=%s", user.id)
        raise http_from_domain(exc) from exc
    return TopicPreviewOut(snapshot=result.snapshot, notified=result.notified)


@router.post("/notify", response_model=TopicNotifyOut)
async def notify_topic_text(
    body: TopicNotifyRequest,
    user: User = Depends(get_current_user),
    notifier: NotifierPort = Depends(get_notifier),
    format_found: Callable[[str, str], str] = Depends(get_format_found),
) -> TopicNotifyOut:
    try:
        await topics_uc.send_found_text(
            notifier=notifier,
            user=user,
            prompt=body.prompt,
            text=body.text,
            format_found=format_found,
        )
    except DomainError as exc:
        raise http_from_domain(exc) from exc
    return TopicNotifyOut(notified=True)


@router.post("", response_model=TopicOut, status_code=201)
async def create_topic(
    body: TopicCreate,
    user: User = Depends(get_current_user),
    topic_repo: TopicRepository = Depends(get_topic_repo),
    search: SearchPort = Depends(get_search),
    notifier: NotifierPort = Depends(get_notifier),
    clock: Clock = Depends(get_clock),
    format_found: Callable[[str, str], str] = Depends(get_format_found),
) -> TopicOut:
    try:
        topic = await topics_uc.create_topic(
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
            format_found=format_found,
        )
    except DomainError as exc:
        raise http_from_domain(exc) from exc
    return _topic_out(topic)


@router.post("/{topic_id}/run-now", response_model=TopicOut)
async def run_topic_now(
    topic_id: int,
    user: User = Depends(get_current_user),
    topic_repo: TopicRepository = Depends(get_topic_repo),
    search: SearchPort = Depends(get_search),
    notifier: NotifierPort = Depends(get_notifier),
    clock: Clock = Depends(get_clock),
    format_update: Callable[[str, str], str] = Depends(get_format_update),
) -> TopicOut:
    try:
        topic = await process_uc.run_topic_now(
            topic_repo=topic_repo,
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
    user: User = Depends(get_current_user),
    topic_repo: TopicRepository = Depends(get_topic_repo),
    notifier: NotifierPort = Depends(get_notifier),
    format_found: Callable[[str, str], str] = Depends(get_format_found),
) -> TopicOut:
    try:
        topic = await topics_uc.send_topic_snapshot(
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
    user: User = Depends(get_current_user),
    topic_repo: TopicRepository = Depends(get_topic_repo),
    clock: Clock = Depends(get_clock),
) -> TopicOut:
    payload = body.model_dump(exclude_unset=True)
    try:
        topic = await topics_uc.update_topic(
            topic_repo=topic_repo,
            clock=clock,
            user=user,
            topic_id=topic_id,
            prompt=payload.get("prompt"),
            interval_hours=payload.get("interval_hours"),
            is_active=payload.get("is_active"),
            with_conclusions=payload.get("with_conclusions"),
            with_sources=payload.get("with_sources"),
        )
    except DomainError as exc:
        raise http_from_domain(exc) from exc
    return _topic_out(topic)


@router.delete("/{topic_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_topic(
    topic_id: int,
    user: User = Depends(get_current_user),
    topic_repo: TopicRepository = Depends(get_topic_repo),
) -> None:
    try:
        await topics_uc.delete_topic(topic_repo, user, topic_id)
    except DomainError as exc:
        raise http_from_domain(exc) from exc


@router.get("/{topic_id}/runs", response_model=list[TopicRunOut])
async def list_topic_runs(
    topic_id: int,
    limit: int = Query(default=20, ge=1, le=100),
    user: User = Depends(get_current_user),
    topic_repo: TopicRepository = Depends(get_topic_repo),
) -> list[TopicRunOut]:
    try:
        runs = await topics_uc.list_topic_runs(
            topic_repo, user, topic_id, limit=limit
        )
    except DomainError as exc:
        raise http_from_domain(exc) from exc
    return [TopicRunOut.model_validate(run, from_attributes=True) for run in runs]
