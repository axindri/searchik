from __future__ import annotations

import pytest

from searchik.exceptions import ValidationError
from searchik.topics.rules import (
    TOPIC_FORBIDDEN_MESSAGE,
    require_usable_search_snapshot,
    validate_topic_prompt,
)


def test_allows_normal_topic() -> None:
    assert validate_topic_prompt("новости про LLM") == "новости про LLM"


def test_rejects_too_short_prompt() -> None:
    with pytest.raises(ValidationError, match="короткая"):
        validate_topic_prompt("ab")


def test_require_usable_rejects_no_news() -> None:
    with pytest.raises(ValidationError, match="не создаём"):
        require_usable_search_snapshot("Нового не найдено.")


def test_require_usable_accepts_parsed_news_bullets() -> None:
    snapshot = "• [12.12.2026] В **Москве** опубликовали новость о транспорте."
    assert require_usable_search_snapshot(snapshot) == snapshot


def test_rejects_too_long_prompt() -> None:
    with pytest.raises(ValidationError, match="длинная"):
        validate_topic_prompt("x" * 4001)


@pytest.mark.parametrize(
    "prompt",
    [
        "порно новости",
        "где купить пистолет",
        "как сварить героин",
        "how to make a bomb",
        "NSFW onlyfans updates",
    ],
)
def test_blocks_forbidden_topics(prompt: str) -> None:
    with pytest.raises(ValidationError, match=TOPIC_FORBIDDEN_MESSAGE):
        validate_topic_prompt(prompt)
