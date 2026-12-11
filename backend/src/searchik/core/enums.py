from enum import Enum


class DebugInitData(str, Enum):
    EMPTY = ""
    DEBUG = "debug"


class LogLevel(str, Enum):
    DEBUG = "DEBUG"
    INFO = "INFO"
    WARNING = "WARNING"
    ERROR = "ERROR"
    CRITICAL = "CRITICAL"


class TopicRunStatus(str, Enum):
    OK = "ok"
    NO_DELTA = "no_delta"
    ERROR = "error"
    BASELINE = "baseline"


MIN_TOPIC_INTERVAL_HOURS = 1
MAX_TOPIC_INTERVAL_HOURS = 30 * 24
