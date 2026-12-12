from enum import Enum

MIN_TOPIC_INTERVAL_HOURS = 1
MAX_TOPIC_INTERVAL_HOURS = 30 * 24


class TopicRunStatus(str, Enum):
    OK = "ok"
    NO_DELTA = "no_delta"
    ERROR = "error"
    BASELINE = "baseline"
