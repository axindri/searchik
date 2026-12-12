import logging
import sys
from enum import Enum

from searchik.config import get_settings

_CONFIGURED = False


class LogLevel(str, Enum):
    DEBUG = "DEBUG"
    INFO = "INFO"
    WARNING = "WARNING"
    ERROR = "ERROR"
    CRITICAL = "CRITICAL"


def setup_logging() -> None:
    global _CONFIGURED
    if _CONFIGURED:
        return

    settings = get_settings()
    level = LogLevel.DEBUG if settings.debug else LogLevel.INFO

    root = logging.getLogger()
    root.setLevel(level.value)

    if not root.handlers:
        handler = logging.StreamHandler(sys.stdout)
        handler.setLevel(level.value)
        handler.setFormatter(
            logging.Formatter(
                fmt="%(asctime)s | %(levelname)s | %(name)s | %(message)s",
                datefmt="%Y-%m-%d %H:%M:%S",
            )
        )
        root.addHandler(handler)

    _CONFIGURED = True


def get_logger(name: str = "searchik") -> logging.Logger:
    setup_logging()
    return logging.getLogger(name)