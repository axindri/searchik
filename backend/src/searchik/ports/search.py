from __future__ import annotations

from dataclasses import dataclass
from typing import Protocol


@dataclass(frozen=True)
class DeltaResult:
    has_delta: bool
    summary: str = ""


class SearchPort(Protocol):
    async def search(self, prompt: str) -> str: ...

    async def compare_delta(
        self,
        *,
        user_prompt: str,
        previous_snapshot: str | None,
        new_snapshot: str,
    ) -> DeltaResult: ...
