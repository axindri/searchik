import logging
import sys

from searchik.core.enums import LogLevel
from searchik.core.settings import get_settings

_CONFIGURED = False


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
