from __future__ import annotations

from collections.abc import Callable
from searchik.logging import get_logger
from searchik.entities import Topic, User
from searchik.exceptions import (
    ConflictError,
    NotFoundError,
    NotifyError,
    ValidationError,
)
from searchik.topics.rules import (
    TOPIC_FORBIDDEN_MESSAGE,
    TOPIC_NO_NEWS_MESSAGE,
    compute_next_run_at,
    is_moderation_refusal,
    is_no_new_snapshot,
    require_usable_search_snapshot,
    validate_category_tag,
    validate_interval_hours,
    validate_topic_prompt,
)
from searchik.topics.notification import send_auto_notification
from searchik.topics.ports import Clock
from searchik.topics.ports import NotifierPort
from searchik.topics.ports import SearchPort
from searchik.topics.ports import TopicRepository
from searchik.topics.ports import UserRepository
from searchik.topics.constants import TopicRunStatus, TopicSetupState
from searchik.topics.limits import ensure_topic_quota

logger = get_logger(__name__)

FormatFound = Callable[[str, str], str]
FormatUpdate = Callable[[str, str], str]


def _log_llm_topic_prompt(
    *,
    op: str,
    prompt: str,
    category_tag: str | None,
    telegram_id: int | None,
    user_id: int | None,
    topic_id: int | None,
) -> None:
    logger.info(
        "LLM %s telegram_id=%s user_id=%s topic_id=%s category_tag=%s prompt=%r",
        op,
        telegram_id,
        user_id,
        topic_id,
        category_tag,
        prompt,
    )


def _schedule_ready_topic(topic: Topic, clock: Clock) -> None:
    topic.setup_state = TopicSetupState.READY.value
    topic.setup_error = None
    topic.next_run_at = compute_next_run_at(
        topic.interval_hours, from_time=clock.now()
    )


def _schedule_failed_initial(topic: Topic, clock: Clock, error: str) -> None:
    """Terminal failed first fetch: no worker reschedule (avoid LLM retry loops)."""
    topic.setup_state = TopicSetupState.FAILED.value
    topic.setup_error = error[:2000]
    topic.next_run_at = None


def _requeue_failed_setup_after_user_edit(topic: Topic, clock: Clock) -> None:
    if topic.setup_state != TopicSetupState.FAILED.value:
        return
    if (topic.last_snapshot or "").strip():
        return
    topic.setup_state = TopicSetupState.QUEUED.value
    topic.setup_error = None
    topic.next_run_at = clock.now()


async def list_topics(topic_repo: TopicRepository, user: User) -> list[Topic]:
    return await topic_repo.list_for_user(user.id)


async def get_topic(
    topic_repo: TopicRepository, user: User, topic_id: int
) -> Topic:
    topic = await topic_repo.get_for_user(user.id, topic_id)
    if topic is None:
        raise NotFoundError("Topic not found")
    return topic


async def create_topic(
    *,
    topic_repo: TopicRepository,
    clock: Clock,
    user: User,
    prompt: str,
    interval_hours: int,
    initial_snapshot: str | None = None,
    with_conclusions: bool = False,
    with_sources: bool = True,
    with_emojis: bool = False,
    category_tag: str | None = None,
    notifier: NotifierPort | None = None,
    format_found: FormatFound | None = None,
) -> Topic:
    interval = validate_interval_hours(interval_hours)
    trimmed = validate_topic_prompt(prompt)
    tag = validate_category_tag(category_tag)
    await ensure_topic_quota(topic_repo, user)
    conclusions = bool(with_conclusions)
    sources = bool(with_sources)
    emojis = bool(with_emojis)
    snapshot = (initial_snapshot or "").strip()
    if snapshot:
        snapshot = require_usable_search_snapshot(snapshot)

    now = clock.now()
    topic = await topic_repo.create(
        user_id=user.id,
        prompt=trimmed,
        interval_hours=interval,
        initial_snapshot=snapshot or None,
        now=now,
        with_conclusions=conclusions,
        with_sources=sources,
        with_emojis=emojis,
        category_tag=tag,
    )
    if snapshot and notifier is not None and format_found is not None:
        await send_auto_notification(
            user=user,
            notifier=notifier,
            clock=clock,
            chat_id=user.telegram_id,
            text=format_found(topic.prompt, snapshot),
        )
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
    with_emojis: bool | None = None,
    category_tag: str | None | object = ...,
) -> Topic:
    topic = await topic_repo.get_for_user(user.id, topic_id)
    if topic is None:
        raise NotFoundError("Topic not found")

    setup_edit = False
    if prompt is not None:
        topic.prompt = validate_topic_prompt(prompt)
        setup_edit = True

    if category_tag is not ...:
        topic.category_tag = validate_category_tag(category_tag)  # type: ignore[arg-type]
        setup_edit = True

    if setup_edit:
        _requeue_failed_setup_after_user_edit(topic, clock)

    if interval_hours is not None:
        interval = validate_interval_hours(interval_hours)
        topic.interval_hours = interval
        if topic.last_run_at is not None:
            topic.next_run_at = compute_next_run_at(interval, from_time=topic.last_run_at)
        else:
            topic.next_run_at = clock.now()

    if is_active is not None:
        topic.is_active = is_active
        if (
            topic.is_active
            and topic.next_run_at is None
            and topic.setup_state != TopicSetupState.FAILED.value
        ):
            topic.next_run_at = clock.now()

    if with_conclusions is not None:
        topic.with_conclusions = bool(with_conclusions)

    if with_sources is not None:
        topic.with_sources = bool(with_sources)

    if with_emojis is not None:
        topic.with_emojis = bool(with_emojis)

    return await topic_repo.save(topic)


async def delete_topic(
    topic_repo: TopicRepository, user: User, topic_id: int
) -> None:
    topic = await topic_repo.get_for_user(user.id, topic_id)
    if topic is None:
        raise NotFoundError("Topic not found")
    await topic_repo.delete(user.id, topic_id)


async def send_topic_snapshot(
    *,
    topic_repo: TopicRepository,
    notifier: NotifierPort,
    user: User,
    topic_id: int,
    format_found: FormatFound,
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


async def _resolve_telegram_id(
    topic_repo: TopicRepository, topic: Topic
) -> int | None:
    if topic.telegram_id is not None:
        return topic.telegram_id
    loaded = await topic_repo.get_for_user_with_telegram(topic.user_id, topic.id)
    if loaded is None or loaded.telegram_id is None:
        return None
    topic.telegram_id = loaded.telegram_id
    return loaded.telegram_id


async def _finish_error_run(
    *,
    topic_repo: TopicRepository,
    clock: Clock,
    topic: Topic,
    run_id: int,
    error: str,
) -> Topic:
    now = clock.now()
    topic.last_run_at = now
    if not (topic.last_snapshot or "").strip():
        _schedule_failed_initial(topic, clock, error)
    await topic_repo.save(topic)
    await topic_repo.update_run(
        run_id,
        status=TopicRunStatus.ERROR.value,
        finished_at=now,
        error=error[:2000],
    )
    return topic


async def process_topic(
    *,
    topic_repo: TopicRepository,
    user_repo: UserRepository,
    search: SearchPort,
    notifier: NotifierPort,
    clock: Clock,
    topic: Topic,
    format_update: FormatUpdate,
    format_found: FormatFound | None = None,
) -> Topic:
    started = clock.now()
    run = await topic_repo.add_run(
        topic_id=topic.id,
        started_at=started,
        status=TopicRunStatus.RUNNING.value,
    )

    try:
        try:
            validate_topic_prompt(topic.prompt)
        except ValidationError as exc:
            return await _finish_error_run(
                topic_repo=topic_repo,
                clock=clock,
                topic=topic,
                run_id=run.id,
                error=str(exc),
            )

        conclusions = bool(topic.with_conclusions)
        sources = bool(topic.with_sources)
        emojis = bool(topic.with_emojis)
        _log_llm_topic_prompt(
            op="search",
            prompt=topic.prompt,
            category_tag=topic.category_tag,
            telegram_id=topic.telegram_id,
            user_id=topic.user_id,
            topic_id=topic.id,
        )
        new_snapshot = await search.search(
            topic.prompt,
            with_conclusions=conclusions,
            with_sources=sources,
            with_emojis=emojis,
            category_tag=topic.category_tag,
        )
        if is_moderation_refusal(new_snapshot):
            return await _finish_error_run(
                topic_repo=topic_repo,
                clock=clock,
                topic=topic,
                run_id=run.id,
                error=TOPIC_FORBIDDEN_MESSAGE,
            )

        previous = topic.last_snapshot
        is_baseline = not previous or not previous.strip()
        now = clock.now()

        if is_baseline:
            if is_moderation_refusal(new_snapshot):
                error = TOPIC_FORBIDDEN_MESSAGE
                _schedule_failed_initial(topic, clock, error)
                topic.last_run_at = now
                await topic_repo.save(topic)
                await topic_repo.update_run(
                    run.id,
                    status=TopicRunStatus.ERROR.value,
                    finished_at=now,
                    raw_output=new_snapshot,
                    error=error,
                )
                return topic
            if is_no_new_snapshot(new_snapshot):
                error = TOPIC_NO_NEWS_MESSAGE
                logger.warning(
                    "Baseline no news topic_id=%s category_tag=%s prompt_len=%s llm_len=%s",
                    topic.id,
                    topic.category_tag,
                    len(topic.prompt),
                    len(new_snapshot or ""),
                )
                _schedule_failed_initial(topic, clock, error)
                topic.last_run_at = now
                await topic_repo.save(topic)
                await topic_repo.update_run(
                    run.id,
                    status=TopicRunStatus.NO_DELTA.value,
                    finished_at=now,
                    raw_output=new_snapshot,
                    error=error,
                )
                return topic
            try:
                usable = require_usable_search_snapshot(new_snapshot)
            except ValidationError as exc:
                _schedule_failed_initial(topic, clock, str(exc))
                topic.last_run_at = now
                await topic_repo.save(topic)
                await topic_repo.update_run(
                    run.id,
                    status=TopicRunStatus.ERROR.value,
                    finished_at=now,
                    raw_output=new_snapshot,
                    error=str(exc)[:2000],
                )
                return topic
            topic.last_snapshot = usable
            topic.last_run_at = now
            _schedule_ready_topic(topic, clock)
            await topic_repo.save(topic)
            await topic_repo.update_run(
                run.id,
                status=TopicRunStatus.BASELINE.value,
                finished_at=now,
                raw_output=usable,
                delta_summary=None,
            )
            if format_found is not None:
                chat_id = await _resolve_telegram_id(topic_repo, topic)
                if chat_id is not None:
                    owner = await user_repo.get_by_id(topic.user_id)
                    sent = await send_auto_notification(
                        user=owner,
                        notifier=notifier,
                        clock=clock,
                        chat_id=chat_id,
                        text=format_found(topic.prompt, usable),
                    )
                    if not sent:
                        logger.warning(
                            "Baseline notify failed topic_id=%s chat_id=%s",
                            topic.id,
                            chat_id,
                        )
            return topic

        _log_llm_topic_prompt(
            op="delta",
            prompt=topic.prompt,
            category_tag=topic.category_tag,
            telegram_id=topic.telegram_id,
            user_id=topic.user_id,
            topic_id=topic.id,
        )
        delta = await search.compare_delta(
            user_prompt=topic.prompt,
            previous_snapshot=previous,
            new_snapshot=new_snapshot,
            with_conclusions=conclusions,
            with_sources=sources,
            with_emojis=emojis,
            category_tag=topic.category_tag,
        )

        has_updates = bool(
            delta.has_delta
            and (delta.summary or "").strip()
            and not is_no_new_snapshot(delta.summary)
            and not is_no_new_snapshot(new_snapshot)
        )

        topic.last_run_at = now
        if has_updates:
            topic.last_snapshot = new_snapshot
        await topic_repo.save(topic)

        if has_updates:
            await topic_repo.update_run(
                run.id,
                status=TopicRunStatus.OK.value,
                finished_at=now,
                raw_output=new_snapshot,
                delta_summary=delta.summary,
            )
            chat_id = await _resolve_telegram_id(topic_repo, topic)
            if chat_id is not None:
                owner = await user_repo.get_by_id(topic.user_id)
                sent = await send_auto_notification(
                    user=owner,
                    notifier=notifier,
                    clock=clock,
                    chat_id=chat_id,
                    text=format_update(topic.prompt, delta.summary),
                )
                if not sent:
                    logger.warning(
                        "Delta notify failed topic_id=%s chat_id=%s",
                        topic.id,
                        chat_id,
                    )
            else:
                logger.warning(
                    "Delta notify skipped: no telegram_id topic_id=%s user_id=%s",
                    topic.id,
                    topic.user_id,
                )
        else:
            await topic_repo.update_run(
                run.id,
                status=TopicRunStatus.NO_DELTA.value,
                finished_at=now,
                raw_output=new_snapshot,
                delta_summary=None,
            )
        return topic
    except Exception as exc:
        if not (topic.last_snapshot or "").strip():
            _schedule_failed_initial(topic, clock, str(exc))
            await topic_repo.save(topic)
        return await _finish_error_run(
            topic_repo=topic_repo,
            clock=clock,
            topic=topic,
            run_id=run.id,
            error=str(exc),
        )


async def run_topic_now(
    *,
    topic_repo: TopicRepository,
    user_repo: UserRepository,
    search: SearchPort,
    notifier: NotifierPort,
    clock: Clock,
    user_id: int,
    topic_id: int,
    format_update: FormatUpdate,
) -> Topic:
    topic = await topic_repo.get_for_user_with_telegram(user_id, topic_id)
    if topic is None:
        raise NotFoundError("Topic not found")
    topic = await process_topic(
        topic_repo=topic_repo,
        user_repo=user_repo,
        search=search,
        notifier=notifier,
        clock=clock,
        topic=topic,
        format_update=format_update,
        format_found=None,
    )
    if (topic.last_snapshot or "").strip() and topic.next_run_at is None:
        _schedule_ready_topic(topic, clock)
    return await topic_repo.save(topic)


async def run_due_topics(
    *,
    topic_repo: TopicRepository,
    user_repo: UserRepository,
    search: SearchPort,
    notifier: NotifierPort,
    clock: Clock,
    format_update: FormatUpdate,
    format_found: FormatFound,
    limit: int = 20,
) -> int:
    now = clock.now()
    claimed = await topic_repo.claim_due(now=now, limit=limit)
    for claimed_topic in claimed:
        try:
            # Same load path as manual run-now: topic + user.telegram_id.
            topic = await topic_repo.get_for_user_with_telegram(
                claimed_topic.user_id, claimed_topic.id
            )
            if topic is None:
                logger.warning(
                    "Due topic missing after claim topic_id=%s user_id=%s",
                    claimed_topic.id,
                    claimed_topic.user_id,
                )
                continue
            topic.next_run_at = claimed_topic.next_run_at
            if topic.telegram_id is None:
                topic.telegram_id = claimed_topic.telegram_id
            await process_topic(
                topic_repo=topic_repo,
                user_repo=user_repo,
                search=search,
                notifier=notifier,
                clock=clock,
                topic=topic,
                format_update=format_update,
                format_found=format_found,
            )
        except Exception:
            logger.exception(
                "Due topic processing failed topic_id=%s", claimed_topic.id
            )
            await topic_repo.rollback()
            continue
    return len(claimed)
