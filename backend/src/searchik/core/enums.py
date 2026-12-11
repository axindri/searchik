from enum import Enum, IntEnum


class DebugInitData(str, Enum):
    EMPTY = ""
    DEBUG = "debug"


class LogLevel(str, Enum):
    DEBUG = "DEBUG"
    INFO = "INFO"
    WARNING = "WARNING"
    ERROR = "ERROR"
    CRITICAL = "CRITICAL"


class TopicIntervalHours(IntEnum):
    HOUR_1 = 1
    HOUR_2 = 2
    HOUR_24 = 24


class TopicRunStatus(str, Enum):
    OK = "ok"
    NO_DELTA = "no_delta"
    ERROR = "error"
    BASELINE = "baseline"
