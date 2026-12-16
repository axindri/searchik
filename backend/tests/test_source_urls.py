from types import SimpleNamespace

from searchik.topics.source_urls import sanitize_source_url
from searchik.yandex.source_urls import (
    extract_citation_urls,
    reconcile_snapshot_sources,
)


def test_sanitize_rejects_example_com() -> None:
    assert sanitize_source_url("https://example.com/a") is None


def test_sanitize_strips_markdown_suffix() -> None:
    assert (
        sanitize_source_url("https://www.rbc.ru/news**")
        == "https://www.rbc.ru/news"
    )


def test_reconcile_replaces_bullet_urls_with_citations() -> None:
    raw = (
        "• [01.01.2026] Факт один — источник: https://example.com/one\n"
        "• Факт два — источник: https://example.com/two"
    )
    out = reconcile_snapshot_sources(
        raw,
        citation_urls=[
            "https://www.rbc.ru/one",
            "https://www.kommersant.ru/two",
        ],
    )
    assert "https://www.rbc.ru/one" in out
    assert "https://www.kommersant.ru/two" in out
    assert "example.com" not in out


def test_extract_citation_urls_from_response() -> None:
    response = SimpleNamespace(
        output=[
            SimpleNamespace(
                type="message",
                content=[
                    SimpleNamespace(
                        annotations=[
                            SimpleNamespace(
                                type="url_citation",
                                url="https://www.vedomosti.ru/a",
                                title="A",
                            )
                        ]
                    )
                ],
            )
        ]
    )
    assert extract_citation_urls(response) == ["https://www.vedomosti.ru/a"]