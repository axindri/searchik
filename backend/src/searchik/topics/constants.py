from enum import Enum

MIN_TOPIC_INTERVAL_HOURS = 1
MAX_TOPIC_INTERVAL_HOURS = 30 * 24

MIN_TOPIC_PROMPT_LENGTH = 3
MAX_TOPIC_PROMPT_LENGTH = 400

# Short labels like «Йога», «Спорт» — LLM expands to latest-news search.
TERSE_TOPIC_MAX_WORDS = 4
TERSE_TOPIC_MAX_CHARS = 48

# Free-tier cap; raise via billing/plan later (see topics.limits.topic_limit_for_user).
MAX_TOPICS_FREE = 5

# Keep in sync with frontend `shared/config/topicCategories.ts`.
TOPIC_CATEGORY_TAGS = frozenset({
    "sport",
    "politics",
    "it",
    "finance",
    "travel",
    "food",
    "music",
    "cinema",
    "health",
    "education",
    "business",
    "science",
    "games",
    "auto",
})
MAX_TOPIC_CATEGORY_TAG_LENGTH = 32


class TopicRunStatus(str, Enum):
    RUNNING = "running"
    OK = "ok"
    NO_DELTA = "no_delta"
    ERROR = "error"
    BASELINE = "baseline"


class TopicSearchStatus(str, Enum):
    """Worker-backed search lifecycle exposed to the mini-app."""

    IDLE = "idle"
    QUEUED = "queued"
    RUNNING = "running"
    FAILED = "failed"
