from enum import Enum

MIN_TOPIC_INTERVAL_HOURS = 1
MAX_TOPIC_INTERVAL_HOURS = 30 * 24

MIN_TOPIC_PROMPT_LENGTH = 3
MAX_TOPIC_PROMPT_LENGTH = 400

# Free-tier cap; raise via billing/plan later (see topics.limits.topic_limit_for_user).
MAX_TOPICS_FREE = 5

# Keep in sync with frontend `shared/config/topicCategories.ts`.
TOPIC_CATEGORY_TAGS = frozenset({"sport", "politics", "it", "finance"})
MAX_TOPIC_CATEGORY_TAG_LENGTH = 32


class TopicRunStatus(str, Enum):
    OK = "ok"
    NO_DELTA = "no_delta"
    ERROR = "error"
    BASELINE = "baseline"
