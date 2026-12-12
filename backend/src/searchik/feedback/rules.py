from searchik.exceptions import ValidationError
from searchik.feedback.constants import FEEDBACK_MESSAGE_MAX_LENGTH, PRESET_KEYS


def validate_feedback_payload(
    *,
    is_freeform: bool,
    preset_key: str | None,
    message: str | None,
) -> tuple[str | None, str | None]:
    text = (message or "").strip()
    key = (preset_key or "").strip() or None

    if is_freeform:
        if key:
            raise ValidationError("preset_key must be empty for freeform feedback")
        if not text:
            raise ValidationError("Message is required for freeform feedback")
        if len(text) > FEEDBACK_MESSAGE_MAX_LENGTH:
            raise ValidationError("Message is too long")
        return None, text

    if not key or key not in PRESET_KEYS:
        raise ValidationError("Invalid or missing preset_key")
    if text:
        raise ValidationError("Message must be empty when using a preset")
    return key, None