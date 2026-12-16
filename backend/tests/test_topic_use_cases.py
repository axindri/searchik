from __future__ import annotations

import pytest

from searchik.entities import User
from searchik.exceptions import ConflictError, ValidationError
from searchik.topics import service as topics_service
from searchik.topics.constants import MAX_TOPICS_FREE
from searchik.topics.ports import DeltaResult
from tests.fakes import FakeClock, FakeNotifier, FakeSearch, FakeTopicRepo, FakeUserRepo


def _user() -> User:
    return User(id=1, telegram_id=42)


def _user_repo() -> FakeUserRepo:
    repo = FakeUserRepo()
    repo.users[1] = _user()
    return repo


def _format_found(prompt: str, text: str) -> str:
    return f"found:{prompt}:{text}"


def _format_update(prompt: str, summary: str) -> str:
    return f"update:{prompt}:{summary}"


@pytest.mark.asyncio
async def test_create_searches_and_sends_first_snapshot() -> None:
    repo = FakeTopicRepo()
    notifier = FakeNotifier()
    search = FakeSearch()
    search.snapshot = "initial findings"
    clock = FakeClock()
    topic = await topics_service.create_topic(
        topic_repo=repo,
        search=search,
        notifier=notifier,
        clock=clock,
        user=_user(),
        prompt="llm news",
        interval_hours=1,
        format_found=_format_found,
    )
    assert topic.last_snapshot == "initial findings"
    assert topic.last_run_at == clock.now()
    assert topic.with_conclusions is False
    assert topic.with_sources is True
    assert search.search_calls == [("llm news", False, True, False, None)]
    assert len(notifier.sent) == 1
    assert notifier.sent[0] == (42, "found:llm news:initial findings", False)


@pytest.mark.asyncio
async def test_create_stores_category_tag() -> None:
    repo = FakeTopicRepo()
    notifier = FakeNotifier()
    search = FakeSearch()
    search.snapshot = "sport news"
    clock = FakeClock()
    topic = await topics_service.create_topic(
        topic_repo=repo,
        search=search,
        notifier=notifier,
        clock=clock,
        user=_user(),
        prompt="football team news",
        interval_hours=24,
        category_tag="sport",
        format_found=_format_found,
    )
    assert topic.category_tag == "sport"
    assert search.search_calls == [
        ("football team news", False, True, False, "sport"),
    ]


@pytest.mark.asyncio
async def test_create_with_conclusions_and_sources_passes_flags() -> None:
    repo = FakeTopicRepo()
    notifier = FakeNotifier()
    search = FakeSearch()
    search.snapshot = "with options"
    clock = FakeClock()
    topic = await topics_service.create_topic(
        topic_repo=repo,
        search=search,
        notifier=notifier,
        clock=clock,
        user=_user(),
        prompt="llm news",
        interval_hours=1,
        with_conclusions=True,
        with_sources=True,
        with_emojis=True,
        format_found=_format_found,
    )
    assert topic.with_conclusions is True
    assert topic.with_sources is True
    assert topic.with_emojis is True
    assert search.search_calls == [("llm news", True, True, True, None)]


@pytest.mark.asyncio
async def test_create_rejects_when_topic_quota_reached() -> None:
    repo = FakeTopicRepo()
    notifier = FakeNotifier()
    search = FakeSearch()
    search.snapshot = "should not run"
    clock = FakeClock()
    user = _user()
    for index in range(MAX_TOPICS_FREE):
        await repo.create(
            user_id=user.id,
            prompt=f"topic-{index}",
            interval_hours=24,
            initial_snapshot="snapshot",
            now=clock.now(),
        )
    with pytest.raises(ValidationError, match="лимит"):
        await topics_service.create_topic(
            topic_repo=repo,
            search=search,
            notifier=notifier,
            clock=clock,
            user=user,
            prompt="one more",
            interval_hours=24,
            format_found=_format_found,
        )
    assert len(repo.topics) == MAX_TOPICS_FREE
    assert search.search_calls == []
    assert len(notifier.sent) == 0


@pytest.mark.asyncio
async def test_create_rejects_no_news_without_persisting() -> None:
    repo = FakeTopicRepo()
    notifier = FakeNotifier()
    search = FakeSearch()
    search.snapshot = "Нового не найдено."
    clock = FakeClock()
    with pytest.raises(ValidationError, match="не создаём"):
        await topics_service.create_topic(
            topic_repo=repo,
            search=search,
            notifier=notifier,
            clock=clock,
            user=_user(),
            prompt="obscure topic",
            interval_hours=24,
            format_found=_format_found,
        )
    assert len(repo.topics) == 0
    assert len(notifier.sent) == 0


@pytest.mark.asyncio
async def test_create_with_provided_snapshot_sends_it() -> None:
    repo = FakeTopicRepo()
    notifier = FakeNotifier()
    search = FakeSearch()
    search.snapshot = "should not use"
    clock = FakeClock()
    snapshot = "provided snapshot"
    topic = await topics_service.create_topic(
        topic_repo=repo,
        search=search,
        notifier=notifier,
        clock=clock,
        user=_user(),
        prompt="llm news",
        interval_hours=2,
        initial_snapshot=snapshot,
        format_found=_format_found,
    )
    assert topic.last_snapshot == snapshot
    assert len(notifier.sent) == 1
    assert snapshot in notifier.sent[0][1]


@pytest.mark.asyncio
async def test_process_without_delta_does_not_notify() -> None:
    repo = FakeTopicRepo()
    notifier = FakeNotifier()
    search = FakeSearch()
    search.delta = DeltaResult(has_delta=False, summary="")
    clock = FakeClock()
    topic = await repo.create(
        user_id=1,
        prompt="topic",
        interval_hours=1,
        initial_snapshot="old",
        now=clock.now(),
    )
    topic.telegram_id = 42
    result = await topics_service.process_topic(
        topic_repo=repo,
        user_repo=_user_repo(),
        search=search,
        notifier=notifier,
        clock=clock,
        topic=topic,
        format_update=_format_update,
    )
    assert notifier.sent == []
    assert result.last_snapshot == "old"


@pytest.mark.asyncio
async def test_process_no_new_snapshot_keeps_previous() -> None:
    repo = FakeTopicRepo()
    notifier = FakeNotifier()
    search = FakeSearch()
    search.snapshot = "Нового не найдено."
    search.delta = DeltaResult(has_delta=True, summary="Нового не найдено.")
    clock = FakeClock()
    topic = await repo.create(
        user_id=1,
        prompt="topic",
        interval_hours=1,
        initial_snapshot="• old fact",
        now=clock.now(),
    )
    topic.telegram_id = 42
    result = await topics_service.process_topic(
        topic_repo=repo,
        user_repo=_user_repo(),
        search=search,
        notifier=notifier,
        clock=clock,
        topic=topic,
        format_update=_format_update,
    )
    assert notifier.sent == []
    assert result.last_snapshot == "• old fact"


@pytest.mark.asyncio
async def test_process_with_delta_notifies_once() -> None:
    repo = FakeTopicRepo()
    notifier = FakeNotifier()
    search = FakeSearch()
    search.snapshot = "new snap"
    search.delta = DeltaResult(has_delta=True, summary="something new")
    clock = FakeClock()
    topic = await repo.create(
        user_id=1,
        prompt="topic",
        interval_hours=1,
        initial_snapshot="old",
        now=clock.now(),
    )
    topic.telegram_id = 42
    await topics_service.process_topic(
        topic_repo=repo,
        user_repo=_user_repo(),
        search=search,
        notifier=notifier,
        clock=clock,
        topic=topic,
        format_update=_format_update,
    )
    assert len(notifier.sent) == 1
    assert notifier.sent[0] == (42, "update:topic:something new", False)
    assert search.search_calls == [("topic", False, False, False, None)]
    assert search.delta_calls == [(False, False, False, None)]


@pytest.mark.asyncio
async def test_run_due_topics_notifies_like_manual() -> None:
    repo = FakeTopicRepo()
    notifier = FakeNotifier()
    search = FakeSearch()
    search.snapshot = "new snap"
    search.delta = DeltaResult(has_delta=True, summary="due delta")
    clock = FakeClock()
    topic = await repo.create(
        user_id=1,
        prompt="topic",
        interval_hours=1,
        initial_snapshot="old",
        now=clock.now(),
    )
    topic.telegram_id = 42
    topic.next_run_at = clock.now()
    await repo.save(topic)

    count = await topics_service.run_due_topics(
        topic_repo=repo,
        user_repo=_user_repo(),
        search=search,
        notifier=notifier,
        clock=clock,
        format_update=_format_update,
        limit=20,
    )
    assert count == 1
    assert len(notifier.sent) == 1
    assert notifier.sent[0] == (42, "update:topic:due delta", False)


@pytest.mark.asyncio
async def test_process_with_conclusions_and_sources_passes_flags() -> None:
    repo = FakeTopicRepo()
    notifier = FakeNotifier()
    search = FakeSearch()
    search.snapshot = "new snap"
    search.delta = DeltaResult(has_delta=True, summary="new with options")
    clock = FakeClock()
    topic = await repo.create(
        user_id=1,
        prompt="topic",
        interval_hours=1,
        initial_snapshot="old",
        now=clock.now(),
        with_conclusions=True,
        with_sources=True,
        with_emojis=True,
    )
    topic.telegram_id = 42
    await topics_service.process_topic(
        topic_repo=repo,
        user_repo=_user_repo(),
        search=search,
        notifier=notifier,
        clock=clock,
        topic=topic,
        format_update=_format_update,
    )
    assert search.search_calls == [("topic", True, True, True, None)]
    assert search.delta_calls == [(True, True, True, None)]


@pytest.mark.asyncio
async def test_send_empty_snapshot_refuses() -> None:
    repo = FakeTopicRepo()
    notifier = FakeNotifier()
    clock = FakeClock()
    topic = await repo.create(
        user_id=1,
        prompt="topic",
        interval_hours=1,
        initial_snapshot=None,
        now=clock.now(),
    )
    with pytest.raises(ConflictError):
        await topics_service.send_topic_snapshot(
            topic_repo=repo,
            notifier=notifier,
            user=_user(),
            topic_id=topic.id,
            format_found=_format_found,
        )
    assert notifier.sent == []
