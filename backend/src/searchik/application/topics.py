from __future__ import annotations

from dataclasses import dataclass

from searchik.domain.entities import Topic, TopicRun, User
from searchik.domain.errors import (
    ConflictError,
    NotFoundError,
    NotifyError,
    SearchError,
    ValidationError,
)
from searchik.domain.rules import (
    compute_next_run_at,
    is_moderation_refusal,
    validate_interval_hours,
    validate_topic_prompt,
)
from searchik.ports.clock import Clock
from searchik.ports.notifier import NotifierPort
from searchik.ports.repositories import TopicRepository
from searchik.ports.search import SearchPort


@dataclass(frozen=True)
class PreviewResult:
    snapshot: str
    notified: bool = False


async def list_topics(topic_repo: TopicRepository, user: User) -> list[Topic]:
    return await topic_repo.list_for_user(user.id)


async def create_topic(
    *,
    topic_repo: TopicRepository,
    search: SearchPort,
    notifier: NotifierPort,
    clock: Clock,
    user: User,
    prompt: str,
    interval_hours: int,
    initial_snapshot: str | None = None,
    with_conclusions: bool = False,
    with_sources: bool = False,
    format_found,
) -> Topic:
    interval = validate_interval_hours(interval_hours)
    trimmed = validate_topic_prompt(prompt)
    conclusions = bool(with_conclusions)
    sources = bool(with_sources)
    snapshot = (initial_snapshot or "").strip()
    if not snapshot:
        try:
            snapshot = (
                await search.search(
                    trimmed,
                    with_conclusions=conclusions,
                    with_sources=sources,
                )
            ).strip()
        except Exception as exc:
            raise SearchError(str(exc)) from exc
    if not snapshot:
        raise SearchError("Empty search result")
    if is_moderation_refusal(snapshot):
        raise ValidationError(snapshot)

    now = clock.now()
    topic = await topic_repo.create(
        user_id=user.id,
        prompt=trimmed,
        interval_hours=interval,
        initial_snapshot=snapshot,
        now=now,
        with_conclusions=conclusions,
        with_sources=sources,
    )
    await notifier.send(user.telegram_id, format_found(topic.prompt, snapshot))
    return topic


async def update_topic(
    *,
    topic_repo: TopicRepository,
    clock: Clock,
    user: User,
    topic_id: int,
    prompt: str | None = None,
    interval_hours: int | None = None,
    is_active: bool | None = None,
    with_conclusions: bool | None = None,
    with_sources: bool | None = None,
) -> Topic:
    topic = await topic_repo.get_for_user(user.id, topic_id)
    if topic is None:
        raise NotFoundError("Topic not found")

    if prompt is not None:
        topic.prompt = validate_topic_prompt(prompt)

    if interval_hours is not None:
        interval = validate_interval_hours(interval_hours)
        topic.interval_hours = interval
        if topic.last_run_at is not None:
            topic.next_run_at = compute_next_run_at(interval, from_time=topic.last_run_at)
        else:
            topic.next_run_at = clock.now()

    if is_active is not None:
        topic.is_active = is_active
        if topic.is_active and topic.next_run_at is None:
            topic.next_run_at = clock.now()

    if with_conclusions is not None:
        topic.with_conclusions = bool(with_conclusions)

    if with_sources is not None:
        topic.with_sources = bool(with_sources)

    return await topic_repo.save(topic)


async def delete_topic(
    topic_repo: TopicRepository, user: User, topic_id: int
) -> None:
    topic = await topic_repo.get_for_user(user.id, topic_id)
    if topic is None:
        raise NotFoundError("Topic not found")
    await topic_repo.delete(user.id, topic_id)


async def list_topic_runs(
    topic_repo: TopicRepository, user: User, topic_id: int, *, limit: int = 20
) -> list[TopicRun]:
    topic = await topic_repo.get_for_user(user.id, topic_id)
    if topic is None:
        raise NotFoundError("Topic not found")
    return await topic_repo.list_runs(user.id, topic_id, limit=limit)


async def find_now(
    *,
    search: SearchPort,
    prompt: str,
    with_conclusions: bool = False,
    with_sources: bool = False,
) -> PreviewResult:
    trimmed = validate_topic_prompt(prompt)
    try:
        snapshot = await search.search(
            trimmed,
            with_conclusions=bool(with_conclusions),
            with_sources=bool(with_sources),
        )
    except Exception as exc:
        raise SearchError(str(exc)) from exc
    if not snapshot:
        raise SearchError("Empty search result")
    if is_moderation_refusal(snapshot):
        raise ValidationError(snapshot)
    return PreviewResult(snapshot=snapshot, notified=False)


async def send_found_text(
    *,
    notifier: NotifierPort,
    user: User,
    prompt: str,
    text: str,
    format_found,
) -> None:
    sent = await notifier.send(user.telegram_id, format_found(prompt, text))
    if not sent:
        raise NotifyError("Failed to send Telegram message")


async def send_topic_snapshot(
    *,
    topic_repo: TopicRepository,
    notifier: NotifierPort,
    user: User,
    topic_id: int,
    format_found,
) -> Topic:
    topic = await topic_repo.get_for_user(user.id, topic_id)
    if topic is None:
        raise NotFoundError("Topic not found")
    snapshot = (topic.last_snapshot or "").strip()
    if not snapshot:
        raise ConflictError("Snapshot is empty — run a check first")
    sent = await notifier.send(user.telegram_id, format_found(topic.prompt, snapshot))
    if not sent:
        raise NotifyError("Failed to send Telegram message")
    return topic
