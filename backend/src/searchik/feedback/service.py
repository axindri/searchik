from __future__ import annotations

from searchik.entities import User
from searchik.exceptions import NotFoundError
from searchik.feedback.constants import FEEDBACK_PRESETS
from searchik.feedback.models import Feedback
from searchik.feedback.repository import SqlAlchemyFeedbackRepository
from searchik.feedback.rules import validate_feedback_payload
from searchik.topics.repository import SqlAlchemyTopicRepository


async def list_presets() -> list[tuple[str, str]]:
    return list(FEEDBACK_PRESETS.items())


async def submit_feedback(
    *,
    feedback_repo: SqlAlchemyFeedbackRepository,
    topic_repo: SqlAlchemyTopicRepository,
    user: User,
    topic_id: int,
    is_freeform: bool,
    preset_key: str | None,
    message: str | None,
) -> Feedback:
    topic = await topic_repo.get_for_user(user.id, topic_id)
    if topic is None:
        raise NotFoundError("Topic not found")

    resolved_preset, resolved_message = validate_feedback_payload(
        is_freeform=is_freeform,
        preset_key=preset_key,
        message=message,
    )

    return await feedback_repo.create(
        user_id=user.id,
        topic_id=topic.id,
        topic_prompt=topic.prompt,
        preset_key=resolved_preset,
        message=resolved_message,
        is_freeform=bool(is_freeform),
    )