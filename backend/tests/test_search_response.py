from __future__ import annotations

import json

from searchik.llm.prompts import NO_NEWS_EXACT
from searchik.llm.search_response import (
    normalize_search_llm_output,
    render_search_json_to_snapshot,
    try_parse_search_json,
)


def test_parse_json_news_items() -> None:
    payload = {
        "topic": "дата-инжиниринг",
        "news": [
            {
                "title": "Snowflake обновил пайплайны",
                "source": "TechCrunch",
                "date": "10.12.2026",
                "url": "https://example.com/a",
                "summary": "Новые ETL-инструменты.",
            }
        ],
        "refused": False,
    }
    raw = json.dumps(payload, ensure_ascii=False)
    parsed = try_parse_search_json(raw)
    assert parsed is not None
    assert len(parsed.news) == 1
    assert parsed.news[0].title.startswith("Snowflake")


def test_render_json_to_legacy_bullets() -> None:
    payload = {
        "topic": "дата-инжиниринг",
        "news": [
            {
                "title": "Apache Airflow 3",
                "date": "01.12.2026",
                "summary": "Релиз для data pipelines.",
            }
        ],
        "refused": False,
    }
    parsed = try_parse_search_json(json.dumps(payload))
    assert parsed is not None
    md = render_search_json_to_snapshot(parsed)
    assert md.startswith("•")
    assert "Airflow" in md


def test_empty_news_becomes_no_news_exact() -> None:
    raw = '{"topic":"x","news":[],"refused":false}'
    assert normalize_search_llm_output(raw) == NO_NEWS_EXACT


def test_legacy_bullet_passthrough() -> None:
    legacy = "• [12.12.2026] **Test** headline."
    assert normalize_search_llm_output(legacy) == legacy


def test_render_json_includes_emoji_prefix() -> None:
    payload = {
        "topic": "games",
        "news": [
            {
                "title": "Patch **1.2**",
                "date": "01.12.2026",
                "emoji": "🎮",
                "summary": "Balance changes.",
            }
        ],
        "refused": False,
    }
    parsed = try_parse_search_json(json.dumps(payload, ensure_ascii=False))
    assert parsed is not None
    md = render_search_json_to_snapshot(parsed, with_emojis=True)
    assert "🎮" in md
    assert md.startswith("• 🎮")


def test_render_keeps_summary_when_title_phrase_in_summary() -> None:
    payload = {
        "topic": "python",
        "news": [
            {
                "title": "Релиз Python 3.15.3",
                "date": "08.12.2026",
                "summary": "Опубликован стабильный релиз Python 3.15.3 с исправлениями.",
            }
        ],
        "refused": False,
    }
    parsed = try_parse_search_json(json.dumps(payload, ensure_ascii=False))
    assert parsed is not None
    md = render_search_json_to_snapshot(parsed, with_conclusions=True)
    assert "Вывод:" in md
    assert "Опубликован стабильный" in md


def test_json_with_fences() -> None:
    inner = '{"topic":"t","news":[{"title":"A","summary":"B"}],"refused":false}'
    raw = f"```json\n{inner}\n```"
    md = normalize_search_llm_output(raw)
    assert "A" in md