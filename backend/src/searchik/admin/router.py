from __future__ import annotations

from typing import Annotated

from fastapi import APIRouter, Depends, Query, status
from sqlalchemy.ext.asyncio import AsyncSession

from searchik.admin.repository import AdminRepository
from searchik.admin.schemas import (
    AdminTopicListOut,
    AdminTopicOut,
    AdminTopicUpdate,
    AdminUserListOut,
    AdminUserOut,
)
from searchik.admin import service as admin_service
from searchik.auth.admins import require_admin_api
from searchik.dependencies import AppClock, CurrentUser, TopicRepo, UserRepo
from searchik.exceptions import DomainError, http_from_domain
from searchik.database import get_db

router = APIRouter(prefix="/api/admin", tags=["admin"])


async def get_admin_repo(
    db: Annotated[AsyncSession, Depends(get_db)],
) -> AdminRepository:
    return AdminRepository(db)


AdminRepo = Annotated[AdminRepository, Depends(get_admin_repo)]


@router.get("/users", response_model=AdminUserListOut)
async def admin_list_users(
    user: CurrentUser,
    admin_repo: AdminRepo,
    q: str | None = Query(default=None, max_length=120),
    offset: int = Query(default=0, ge=0),
    limit: int = Query(default=30, ge=1, le=100),
) -> AdminUserListOut:
    try:
        require_admin_api(user)
        return await admin_service.list_users(admin_repo, q=q, offset=offset, limit=limit)
    except DomainError as exc:
        raise http_from_domain(exc) from exc


@router.get("/users/{user_id}", response_model=AdminUserOut)
async def admin_get_user(
    user_id: int,
    user: CurrentUser,
    admin_repo: AdminRepo,
) -> AdminUserOut:
    try:
        require_admin_api(user)
        return await admin_service.get_user(admin_repo, user_id)
    except DomainError as exc:
        raise http_from_domain(exc) from exc


@router.delete("/users/{user_id}", status_code=status.HTTP_204_NO_CONTENT)
async def admin_delete_user(
    user_id: int,
    user: CurrentUser,
    admin_repo: AdminRepo,
) -> None:
    try:
        require_admin_api(user)
        await admin_service.delete_user(admin_repo, user_id)
    except DomainError as exc:
        raise http_from_domain(exc) from exc


@router.get("/topics", response_model=AdminTopicListOut)
async def admin_list_topics(
    user: CurrentUser,
    admin_repo: AdminRepo,
    user_id: int | None = Query(default=None, ge=1),
    q: str | None = Query(default=None, max_length=120),
    offset: int = Query(default=0, ge=0),
    limit: int = Query(default=30, ge=1, le=100),
) -> AdminTopicListOut:
    try:
        require_admin_api(user)
        return await admin_service.list_topics(
            admin_repo,
            user_id=user_id,
            q=q,
            offset=offset,
            limit=limit,
        )
    except DomainError as exc:
        raise http_from_domain(exc) from exc


@router.get("/topics/{topic_id}", response_model=AdminTopicOut)
async def admin_get_topic(
    topic_id: int,
    user: CurrentUser,
    admin_repo: AdminRepo,
) -> AdminTopicOut:
    try:
        require_admin_api(user)
        return await admin_service.get_topic(admin_repo, topic_id)
    except DomainError as exc:
        raise http_from_domain(exc) from exc


@router.patch("/topics/{topic_id}", response_model=AdminTopicOut)
async def admin_update_topic(
    topic_id: int,
    body: AdminTopicUpdate,
    user: CurrentUser,
    admin_repo: AdminRepo,
    topic_repo: TopicRepo,
    user_repo: UserRepo,
    clock: AppClock,
) -> AdminTopicOut:
    payload = body.model_dump(exclude_unset=True)
    category_kw: dict = {}
    if "category_tag" in payload:
        category_kw["category_tag"] = payload.pop("category_tag")
    try:
        require_admin_api(user)
        await admin_service.update_topic(
            admin_repo=admin_repo,
            topic_repo=topic_repo,
            user_repo=user_repo,
            clock=clock,
            topic_id=topic_id,
            **payload,
            **category_kw,
        )
        return await admin_service.get_topic(admin_repo, topic_id)
    except DomainError as exc:
        raise http_from_domain(exc) from exc


@router.delete("/topics/{topic_id}", status_code=status.HTTP_204_NO_CONTENT)
async def admin_delete_topic(
    topic_id: int,
    user: CurrentUser,
    admin_repo: AdminRepo,
) -> None:
    try:
        require_admin_api(user)
        await admin_service.delete_topic(admin_repo, topic_id)
    except DomainError as exc:
        raise http_from_domain(exc) from exc


@router.post("/topics/{topic_id}/run-now", response_model=AdminTopicOut)
async def admin_run_topic_now(
    topic_id: int,
    user: CurrentUser,
    admin_repo: AdminRepo,
    topic_repo: TopicRepo,
    clock: AppClock,
) -> AdminTopicOut:
    try:
        require_admin_api(user)
        await admin_service.run_topic_now(
            admin_repo=admin_repo,
            topic_repo=topic_repo,
            clock=clock,
            topic_id=topic_id,
        )
        return await admin_service.get_topic(admin_repo, topic_id)
    except DomainError as exc:
        raise http_from_domain(exc) from exc