from __future__ import annotations

from dataclasses import dataclass
from typing import Protocol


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
    ) -> str: ...

    async def compare_delta(
        self,
        *,
        user_prompt: str,
        previous_snapshot: str | None,
        new_snapshot: str,
        with_conclusions: bool = False,
        with_sources: bool = False,
    ) -> DeltaResult: ...
