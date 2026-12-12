from enum import Enum

MIN_TOPIC_INTERVAL_HOURS = 1
MAX_TOPIC_INTERVAL_HOURS = 30 * 24

MIN_TOPIC_PROMPT_LENGTH = 3
MAX_TOPIC_PROMPT_LENGTH = 4000


class TopicRunStatus(str, Enum):
    OK = "ok"
    NO_DELTA = "no_delta"
    ERROR = "error"
    BASELINE = "baseline"
