from __future__ import annotations

from searchik.entities import User
from searchik.exceptions import ValidationError
from searchik.topics.constants import MAX_TOPICS_FREE
from searchik.topics.ports import TopicRepository

TOPIC_LIMIT_MESSAGE = (
    "Достигнут лимит тем. Удалите одну из существующих, чтобы создать новую."
)


def topic_limit_for_user(_user: User) -> int:
    """Max topics the user may own; hook for paid plans later."""
    return MAX_TOPICS_FREE


async def ensure_topic_quota(topic_repo: TopicRepository, user: User) -> None:
    limit = topic_limit_for_user(user)
    if limit <= 0:
        return
    existing = await topic_repo.list_for_user(user.id)
    if len(existing) >= limit:
        raise ValidationError(TOPIC_LIMIT_MESSAGE)