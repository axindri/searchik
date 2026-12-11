from __future__ import annotations

import pytest

from searchik.domain.errors import ValidationError
from searchik.domain.rules import TOPIC_FORBIDDEN_MESSAGE, validate_topic_prompt


def test_allows_normal_topic() -> None:
    assert validate_topic_prompt("новости про LLM") == "новости про LLM"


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
