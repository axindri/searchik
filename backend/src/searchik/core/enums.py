from enum import Enum

from searchik.domain.enums import (
    MAX_TOPIC_INTERVAL_HOURS,
    MIN_TOPIC_INTERVAL_HOURS,
    TopicRunStatus,
)

__all__ = [
    "DebugInitData",
    "LogLevel",
    "TopicRunStatus",
    "MIN_TOPIC_INTERVAL_HOURS",
    "MAX_TOPIC_INTERVAL_HOURS",
]


class DebugInitData(str, Enum):
    EMPTY = ""
    DEBUG = "debug"


class LogLevel(str, Enum):
    DEBUG = "DEBUG"
    INFO = "INFO"
    WARNING = "WARNING"
    ERROR = "ERROR"
    CRITICAL = "CRITICAL"
