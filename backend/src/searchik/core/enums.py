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
