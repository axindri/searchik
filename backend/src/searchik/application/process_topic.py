from __future__ import annotations

from searchik.domain.entities import Topic
from searchik.domain.enums import TopicRunStatus
from searchik.domain.errors import ValidationError
from searchik.domain.rules import (
    TOPIC_FORBIDDEN_MESSAGE,
    compute_next_run_at,
    is_moderation_refusal,
    is_no_new_snapshot,
    validate_topic_prompt,
)
from searchik.ports.clock import Clock
from searchik.ports.notifier import NotifierPort
from searchik.ports.repositories import TopicRepository
from searchik.ports.search import SearchPort


async def process_topic(
    *,
    topic_repo: TopicRepository,
    search: SearchPort,
    notifier: NotifierPort,
    clock: Clock,
    topic: Topic,
    format_update,
) -> Topic:
    started = clock.now()
    run = await topic_repo.add_run(
        topic_id=topic.id,
        started_at=started,
        status=TopicRunStatus.ERROR.value,
    )

    try:
        try:
            validate_topic_prompt(topic.prompt)
        except ValidationError as exc:
            now = clock.now()
            topic.last_run_at = now
            await topic_repo.save(topic)
            await topic_repo.update_run(
                run.id,
                status=TopicRunStatus.ERROR.value,
                finished_at=now,
                error=str(exc)[:2000],
            )
            return topic

        conclusions = bool(topic.with_conclusions)
        sources = bool(topic.with_sources)
        new_snapshot = await search.search(
            topic.prompt,
            with_conclusions=conclusions,
            with_sources=sources,
        )
        if is_moderation_refusal(new_snapshot):
            now = clock.now()
            topic.last_run_at = now
            await topic_repo.save(topic)
            await topic_repo.update_run(
                run.id,
                status=TopicRunStatus.ERROR.value,
                finished_at=now,
                error=TOPIC_FORBIDDEN_MESSAGE,
            )
            return topic

        previous = topic.last_snapshot
        is_baseline = not previous or not previous.strip()
        now = clock.now()

        if is_baseline:
            topic.last_snapshot = new_snapshot
            topic.last_run_at = now
            await topic_repo.save(topic)
            await topic_repo.update_run(
                run.id,
                status=TopicRunStatus.BASELINE.value,
                finished_at=now,
                raw_output=new_snapshot,
                delta_summary=None,
            )
            return topic

        delta = await search.compare_delta(
            user_prompt=topic.prompt,
            previous_snapshot=previous,
            new_snapshot=new_snapshot,
            with_conclusions=conclusions,
            with_sources=sources,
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
            chat_id = topic.telegram_id
            if chat_id is not None:
                await notifier.send(chat_id, format_update(topic.prompt, delta.summary))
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
        now = clock.now()
        topic.last_run_at = now
        await topic_repo.save(topic)
        await topic_repo.update_run(
            run.id,
            status=TopicRunStatus.ERROR.value,
            finished_at=now,
            error=str(exc)[:2000],
        )
        return topic


async def run_topic_now(
    *,
    topic_repo: TopicRepository,
    search: SearchPort,
    notifier: NotifierPort,
    clock: Clock,
    user_id: int,
    topic_id: int,
    format_update,
) -> Topic:
    from searchik.domain.errors import NotFoundError

    topic = await topic_repo.get_for_user_with_telegram(user_id, topic_id)
    if topic is None:
        raise NotFoundError("Topic not found")
    topic = await process_topic(
        topic_repo=topic_repo,
        search=search,
        notifier=notifier,
        clock=clock,
        topic=topic,
        format_update=format_update,
    )
    topic.next_run_at = compute_next_run_at(topic.interval_hours, from_time=clock.now())
    return await topic_repo.save(topic)


async def run_due_topics(
    *,
    topic_repo: TopicRepository,
    search: SearchPort,
    notifier: NotifierPort,
    clock: Clock,
    format_update,
    limit: int = 20,
) -> int:
    now = clock.now()
    topics = await topic_repo.claim_due(now=now, limit=limit)
    for topic in topics:
        try:
            await process_topic(
                topic_repo=topic_repo,
                search=search,
                notifier=notifier,
                clock=clock,
                topic=topic,
                format_update=format_update,
            )
        except Exception:
            continue
    return len(topics)
