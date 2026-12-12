import pytest

from searchik.exceptions import ValidationError
from searchik.feedback.rules import validate_feedback_payload


def test_preset_requires_valid_key() -> None:
    key, msg = validate_feedback_payload(
        is_freeform=False,
        preset_key="search_results",
        message=None,
    )
    assert key == "search_results"
    assert msg is None


def test_preset_rejects_unknown_key() -> None:
    with pytest.raises(ValidationError):
        validate_feedback_payload(
            is_freeform=False,
            preset_key="nope",
            message=None,
        )


def test_freeform_requires_message() -> None:
    with pytest.raises(ValidationError):
        validate_feedback_payload(
            is_freeform=True,
            preset_key=None,
            message="  ",
        )


def test_freeform_ok() -> None:
    key, msg = validate_feedback_payload(
        is_freeform=True,
        preset_key=None,
        message="Подробности здесь",
    )
    assert key is None
    assert msg == "Подробности здесь"