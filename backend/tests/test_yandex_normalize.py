from __future__ import annotations

from searchik.yandex.client import _normalize_no_news
from searchik.yandex.prompts import NO_NEWS_EXACT


def test_normalize_verbose_no_news() -> None:
    raw = "• Нового не найдено по другим актуальным событиям на 12.12.2026."
    assert _normalize_no_news(raw) == NO_NEWS_EXACT


def test_normalize_empty_delta_summary() -> None:
    assert _normalize_no_news("", empty_ok=True) == ""