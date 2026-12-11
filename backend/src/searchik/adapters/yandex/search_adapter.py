from __future__ import annotations

import asyncio

from searchik.adapters.yandex import client as yandex_client
from searchik.core.settings import Settings
from searchik.domain.errors import SearchError
from searchik.ports.search import DeltaResult


class YandexSearchAdapter:
    def __init__(self, settings: Settings) -> None:
        self._settings = settings

    def _ensure_configured(self) -> None:
        if not self._settings.yandex_api_key or not self._settings.yandex_folder_id:
            raise SearchError("Yandex API is not configured")

    async def search(
        self,
        prompt: str,
        *,
        with_conclusions: bool = False,
        with_sources: bool = False,
    ) -> str:
        self._ensure_configured()
        try:
            return await asyncio.to_thread(
                yandex_client.search_topic,
                self._settings,
                prompt,
                with_conclusions=with_conclusions,
                with_sources=with_sources,
            )
        except SearchError:
            raise
        except Exception as exc:
            raise SearchError(str(exc)) from exc

    async def compare_delta(
        self,
        *,
        user_prompt: str,
        previous_snapshot: str | None,
        new_snapshot: str,
        with_conclusions: bool = False,
        with_sources: bool = False,
    ) -> DeltaResult:
        self._ensure_configured()
        try:
            data = await asyncio.to_thread(
                yandex_client.compare_delta,
                self._settings,
                user_prompt=user_prompt,
                previous_snapshot=previous_snapshot,
                new_snapshot=new_snapshot,
                with_conclusions=with_conclusions,
                with_sources=with_sources,
            )
        except Exception as exc:
            raise SearchError(str(exc)) from exc
        return DeltaResult(
            has_delta=bool(data.get("has_delta")),
            summary=str(data.get("summary") or "").strip(),
        )
