from __future__ import annotations

import re

from searchik.topics.constants import MAX_TOPIC_PROMPT_LENGTH

# Neutralize attempts to break out of delimiters or inject roles.
_INJECTION_SUBSTRINGS: tuple[tuple[str, str], ...] = (
    ("<user_topic>", "〈user_topic〉"),
    ("</user_topic>", "〈/user_topic〉"),
    ("<previous_snapshot>", "〈previous_snapshot〉"),
    ("</previous_snapshot>", "〈/previous_snapshot〉"),
    ("<new_snapshot>", "〈new_snapshot〉"),
    ("</new_snapshot>", "〈/new_snapshot〉"),
    ("```", "'''"),
)

_CONTROL_CHARS_RE = re.compile(r"[\x00-\x08\x0b\x0c\x0e-\x1f\x7f]")
_EXCESS_NEWLINES_RE = re.compile(r"\n{4,}")


def sanitize_user_text_for_llm(text: str, *, max_len: int = MAX_TOPIC_PROMPT_LENGTH) -> str:
    """Prepare untrusted user/topic text before embedding in LLM user messages."""
    cleaned = text.strip()
    cleaned = _CONTROL_CHARS_RE.sub("", cleaned)
    cleaned = _EXCESS_NEWLINES_RE.sub("\n\n\n", cleaned)
    for raw, safe in _INJECTION_SUBSTRINGS:
        cleaned = cleaned.replace(raw, safe)
    if len(cleaned) > max_len:
        cleaned = cleaned[:max_len]
    return cleaned


def wrap_user_topic(topic: str) -> str:
    body = sanitize_user_text_for_llm(topic)
    return f"<user_topic>\n{body}\n</user_topic>"


def wrap_snapshot(tag: str, content: str) -> str:
    """Snapshots are model output but re-fed to delta; still delimit."""
    safe_tag = tag.replace("<", "").replace(">", "")
    body = sanitize_user_text_for_llm(
        content,
        max_len=MAX_TOPIC_PROMPT_LENGTH,
    )
    return f"<{safe_tag}>\n{body}\n</{safe_tag}>"