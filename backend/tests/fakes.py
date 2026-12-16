from __future__ import annotations

from datetime import datetime, timezone
from itertools import count

from searchik.entities import Topic, TopicRun, User
from searchik.topics.constants import TopicSearchStatus
from searchik.topics.rules import compute_next_run_at
from searchik.topics.ports import DeltaResult


class FakeClock:
    def __init__(self, now: datetime | None = None) -> None:
        self._now = now or datetime(2026, 1, 1, 12, 0, tzinfo=timezone.utc)

    def now(self) -> datetime:
        return self._now


class FakeNotifier:
    def __init__(self) -> None:
        self.sent: list[tuple[int, str]] = []
        self.fail = False

    async def send(self, chat_id: int, text: str, *, silent: bool = False) -> bool:
        if self.fail:
            return False
        self.sent.append((chat_id, text, silent))
        return True


class FakeSearch:
    def __init__(self) -> None:
        self.snapshot = "found text"
        self.delta = DeltaResult(has_delta=False, summary="")
        self.search_calls: list[tuple[str, bool, bool, bool, str | None]] = []
        self.delta_calls: list[tuple[bool, bool, bool, str | None]] = []

    async def search(
        self,
        prompt: str,
        *,
        with_conclusions: bool = False,
        with_sources: bool = False,
        with_emojis: bool = False,
        category_tag: str | None = None,
    ) -> str:
        self.search_calls.append(
            (prompt, with_conclusions, with_sources, with_emojis, category_tag)
        )
        return self.snapshot

    async def compare_delta(
        self,
        *,
        user_prompt: str,
        previous_snapshot: str | None,
        new_snapshot: str,
        with_conclusions: bool = False,
        with_sources: bool = False,
        with_emojis: bool = False,
        category_tag: str | None = None,
    ) -> DeltaResult:
        self.delta_calls.append(
            (with_conclusions, with_sources, with_emojis, category_tag)
        )
        return self.delta


class FakeUserRepo:
    def __init__(self) -> None:
        self.users: dict[int, User] = {}
        self._ids = count(1)

    async def upsert_from_telegram(self, tg_user: dict) -> tuple[User, bool]:
        telegram_id = int(tg_user["id"])
        for user in self.users.values():
            if user.telegram_id == telegram_id:
                return user, False
        user = User(id=next(self._ids), telegram_id=telegram_id)
        self.users[user.id] = user
        return user, True

    async def get_by_id(self, user_id: int) -> User | None:
        return self.users.get(user_id)

    async def update_notification_settings(
        self,
        user_id: int,
        *,
        quiet_hours_enabled: bool | None = None,
        quiet_start_minute: int | None = None,
        quiet_end_minute: int | None = None,
    ) -> User | None:
        user = self.users.get(user_id)
        if user is None:
            return None
        if quiet_hours_enabled is not None:
            user.quiet_hours_enabled = quiet_hours_enabled
        if quiet_start_minute is not None:
            user.quiet_start_minute = quiet_start_minute
        if quiet_end_minute is not None:
            user.quiet_end_minute = quiet_end_minute
        return user


class FakeTopicRepo:
    def __init__(self) -> None:
        self.topics: dict[int, Topic] = {}
        self.runs: dict[int, TopicRun] = {}
        self._topic_ids = count(1)
        self._run_ids = count(1)

    async def list_for_user(self, user_id: int) -> list[Topic]:
        return [t for t in self.topics.values() if t.user_id == user_id]

    async def get_for_user(self, user_id: int, topic_id: int) -> Topic | None:
        topic = self.topics.get(topic_id)
        if topic is None or topic.user_id != user_id:
            return None
        return topic

    async def get_for_user_with_telegram(
        self, user_id: int, topic_id: int
    ) -> Topic | None:
        topic = await self.get_for_user(user_id, topic_id)
        if topic is None:
            return None
        # Mirror SQLAlchemy mapper: always expose telegram_id for notify path.
        return Topic(
            id=topic.id,
            user_id=topic.user_id,
            prompt=topic.prompt,
            interval_hours=topic.interval_hours,
            is_active=topic.is_active,
            with_conclusions=topic.with_conclusions,
            with_sources=topic.with_sources,
            with_emojis=topic.with_emojis,
            last_run_at=topic.last_run_at,
            next_run_at=topic.next_run_at,
            last_snapshot=topic.last_snapshot,
            search_status=topic.search_status,
            search_error=topic.search_error,
            created_at=topic.created_at,
            updated_at=topic.updated_at,
            telegram_id=topic.telegram_id,
        )

    async def create(
        self,
        *,
        user_id: int,
        prompt: str,
        interval_hours: int,
        initial_snapshot: str | None,
        now: datetime,
        with_conclusions: bool = False,
        with_sources: bool = False,
        with_emojis: bool = False,
        category_tag: str | None = None,
    ) -> Topic:
        snapshot = (initial_snapshot or "").strip() or None
        if snapshot:
            search_status = TopicSearchStatus.IDLE.value
            next_run = compute_next_run_at(interval_hours, from_time=now)
            last_run = now
        else:
            search_status = TopicSearchStatus.QUEUED.value
            next_run = now
            last_run = None
        topic = Topic(
            id=next(self._topic_ids),
            user_id=user_id,
            prompt=prompt,
            category_tag=category_tag,
            interval_hours=interval_hours,
            is_active=True,
            with_conclusions=with_conclusions,
            with_sources=with_sources,
            with_emojis=with_emojis,
            last_snapshot=snapshot,
            search_status=search_status,
            search_error=None,
            last_run_at=last_run,
            next_run_at=next_run,
            telegram_id=1,
        )
        self.topics[topic.id] = topic
        return topic

    async def save(self, topic: Topic) -> Topic:
        self.topics[topic.id] = topic
        return topic

    async def delete(self, user_id: int, topic_id: int) -> None:
        topic = await self.get_for_user(user_id, topic_id)
        if topic:
            del self.topics[topic_id]

    async def list_runs(
        self, user_id: int, topic_id: int, *, limit: int = 20
    ) -> list[TopicRun]:
        return [
            run
            for run in self.runs.values()
            if run.topic_id == topic_id
        ][:limit]

    async def claim_due(self, *, now: datetime, limit: int = 20) -> list[Topic]:
        due = [
            t
            for t in self.topics.values()
            if t.is_active and t.next_run_at is not None and t.next_run_at <= now
        ]
        due.sort(key=lambda t: t.next_run_at or now)
        claimed = due[:limit]
        for topic in claimed:
            pending_initial = not (topic.last_snapshot or "").strip()
            topic.search_status = TopicSearchStatus.RUNNING.value
            if pending_initial:
                topic.next_run_at = None
            else:
                topic.next_run_at = compute_next_run_at(topic.interval_hours, from_time=now)
        return claimed

    async def add_run(
        self,
        *,
        topic_id: int,
        started_at: datetime,
        status: str,
        finished_at: datetime | None = None,
        raw_output: str | None = None,
        delta_summary: str | None = None,
        error: str | None = None,
    ) -> TopicRun:
        run = TopicRun(
            id=next(self._run_ids),
            topic_id=topic_id,
            started_at=started_at,
            status=status,
            finished_at=finished_at,
            raw_output=raw_output,
            delta_summary=delta_summary,
            error=error,
        )
        self.runs[run.id] = run
        return run

    async def update_run(
        self,
        run_id: int,
        *,
        status: str,
        finished_at: datetime | None = None,
        raw_output: str | None = None,
        delta_summary: str | None = None,
        error: str | None = None,
    ) -> None:
        run = self.runs[run_id]
        run.status = status
        run.finished_at = finished_at
        if raw_output is not None:
            run.raw_output = raw_output
        if delta_summary is not None:
            run.delta_summary = delta_summary
        if error is not None:
            run.error = error

    async def rollback(self) -> None:
        return None
