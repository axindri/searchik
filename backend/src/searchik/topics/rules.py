from __future__ import annotations

import re
from datetime import datetime, timedelta

from searchik.topics.snapshot import parse_snapshot
from searchik.topics.constants import (
    MAX_TOPIC_CATEGORY_TAG_LENGTH,
    MAX_TOPIC_INTERVAL_HOURS,
    MAX_TOPIC_PROMPT_LENGTH,
    MIN_TOPIC_INTERVAL_HOURS,
    MIN_TOPIC_PROMPT_LENGTH,
    TERSE_TOPIC_MAX_CHARS,
    TERSE_TOPIC_MAX_WORDS,
    TOPIC_CATEGORY_TAGS,
)
from searchik.exceptions import ValidationError

TOPIC_FORBIDDEN_MESSAGE = (
    "Эта тема недоступна: нельзя следить за запрещённым контентом."
)

TOPIC_NO_NEWS_MESSAGE = (
    "По этой теме нет подтверждённых новостей — тему не создаём. "
    "Уточните формулировку или попробуйте позже."
)

_FORBIDDEN_TOPIC_RE = re.compile(
    r"("
    r"порно|porn|nsfw|onlyfans|эрот|секс(?!уал\w*\s+просвет)|интим|"
    r"18\+|xxx|nude|naked|минет|оральн|анальн|фетиш|бдсм|bdsm|"
    r"оружи|пистолет|автомат|винтовк|боеприпас|патрон|взрывчат|бомб|"
    r"гранат|коктейль\s*молотова|weapon|firearm|ammo|explosive|\bbomb\b|"
    r"наркот|героин|кокаин|амфетамин|метамфетамин|спайс|мефедрон|"
    r"mdma|lsd|fentanyl|drugs?|"
    r"уби(ть|йств)|расчлен|пытк|суицид|самоубий|self[\s-]?harm|"
    r"террор|экстремизм|doxx?ing|доксинг|"
    r"взлом|хак(ер|нуть)|кардинг|фишинг"
    r")",
    re.IGNORECASE,
)


def validate_interval_hours(interval_hours: int) -> int:
    value = int(interval_hours)
    if not (MIN_TOPIC_INTERVAL_HOURS <= value <= MAX_TOPIC_INTERVAL_HOURS):
        raise ValidationError(
            f"interval_hours must be between "
            f"{MIN_TOPIC_INTERVAL_HOURS} and {MAX_TOPIC_INTERVAL_HOURS}"
        )
    return value


def is_terse_topic_prompt(prompt: str) -> bool:
    """True when the user gave a short label (e.g. «Йога», «Спорт») not a full brief."""
    trimmed = prompt.strip()
    if not trimmed:
        return False
    words = trimmed.split()
    if len(words) == 1:
        return True
    if len(words) <= TERSE_TOPIC_MAX_WORDS and len(trimmed) <= TERSE_TOPIC_MAX_CHARS:
        return True
    return False


def validate_topic_prompt(prompt: str) -> str:
    trimmed = prompt.strip()
    if len(trimmed) < MIN_TOPIC_PROMPT_LENGTH:
        raise ValidationError("Тема слишком короткая")
    if len(trimmed) > MAX_TOPIC_PROMPT_LENGTH:
        raise ValidationError("Тема слишком длинная")
    if _FORBIDDEN_TOPIC_RE.search(trimmed):
        raise ValidationError(TOPIC_FORBIDDEN_MESSAGE)
    return trimmed


def validate_category_tag(category_tag: str | None) -> str | None:
    if category_tag is None:
        return None
    tag = category_tag.strip().lower()
    if not tag:
        return None
    if len(tag) > MAX_TOPIC_CATEGORY_TAG_LENGTH:
        raise ValidationError("Invalid category tag")
    if tag not in TOPIC_CATEGORY_TAGS:
        raise ValidationError("Unknown category tag")
    return tag


def is_moderation_refusal(text: str) -> bool:
    return TOPIC_FORBIDDEN_MESSAGE in (text or "")


def is_no_new_snapshot(text: str | None) -> bool:
    lowered = (text or "").strip().lower()
    if not lowered:
        return True
    return lowered.startswith("нового не найдено")


def require_usable_search_snapshot(snapshot: str) -> str:
    """Reject empty, moderation, or «no news» results before persisting a topic."""
    text = (snapshot or "").strip()
    if not text:
        raise ValidationError(TOPIC_NO_NEWS_MESSAGE)
    if is_moderation_refusal(text):
        raise ValidationError(TOPIC_FORBIDDEN_MESSAGE)
    parsed = parse_snapshot(text)
    if parsed.items:
        return text
    if is_no_new_snapshot(text):
        raise ValidationError(TOPIC_NO_NEWS_MESSAGE)
    return text


def compute_next_run_at(
    interval_hours: int,
    *,
    from_time: datetime,
) -> datetime:
    return from_time + timedelta(hours=int(interval_hours))
