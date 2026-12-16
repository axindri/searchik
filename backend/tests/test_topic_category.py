import pytest

from searchik.exceptions import ValidationError
from searchik.topics.rules import validate_category_tag


def test_validate_category_tag_accepts_known() -> None:
    assert validate_category_tag("sport") == "sport"
    assert validate_category_tag("  IT ") == "it"
    assert validate_category_tag("travel") == "travel"


def test_validate_category_tag_rejects_unknown() -> None:
    with pytest.raises(ValidationError):
        validate_category_tag("movies")


def test_validate_category_tag_none_or_empty() -> None:
    assert validate_category_tag(None) is None
    assert validate_category_tag("") is None
    assert validate_category_tag("   ") is None