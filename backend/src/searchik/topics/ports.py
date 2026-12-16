from __future__ import annotations

from dataclasses import dataclass
from datetime import datetime
from typing import Protocol

from searchik.entities import Topic, TopicRun, User


class UserRepository(Protocol):
    async def upsert_from_telegram(self, tg_user: dict) -> tuple[User, bool]: ...

    async def get_by_id(self, user_id: int) -> User | None: ...

    async def update_notification_settings(
        self,
        user_id: int,
        *,
        quiet_hours_enabled: bool | None = None,
        quiet_start_minute: int | None = None,
        quiet_end_minute: int | None = None,
    ) -> User | None: ...


class TopicRepository(Protocol):
    async def list_for_user(self, user_id: int) -> list[Topic]: ...

    async def get_for_user(self, user_id: int, topic_id: int) -> Topic | None: ...

    async def get_for_user_with_telegram(
        self, user_id: int, topic_id: int
    ) -> Topic | None: ...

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
    ) -> Topic: ...

    async def save(self, topic: Topic) -> Topic: ...

    async def delete(self, user_id: int, topic_id: int) -> None: ...

    async def list_runs(
        self, user_id: int, topic_id: int, *, limit: int = 20
    ) -> list[TopicRun]: ...

    async def claim_due(self, *, now: datetime, limit: int = 20) -> list[Topic]: ...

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
    ) -> TopicRun: ...

    async def update_run(
        self,
        run_id: int,
        *,
        status: str,
        finished_at: datetime | None = None,
        raw_output: str | None = None,
        delta_summary: str | None = None,
        error: str | None = None,
    ) -> None: ...

    async def rollback(self) -> None: ...


@dataclass(frozen=True)
class DeltaResult:
    has_delta: bool
    summary: str = ""


class SearchPort(Protocol):
    async def search(
        self,
        prompt: str,
        *,
        with_conclusions: bool = False,
        with_sources: bool = False,
        with_emojis: bool = False,
        category_tag: str | None = None,
    ) -> str: ...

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
    ) -> DeltaResult: ...


class Clock(Protocol):
    def now(self) -> datetime: ...


class NotifierPort(Protocol):
    async def send(self, chat_id: int, text: str, *, silent: bool = False) -> bool: ...