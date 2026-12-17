from __future__ import annotations

import re

import httpx

from searchik.logging import get_logger
from searchik.config import get_settings
from searchik.topics.category_lens import category_telegram_emoji, category_telegram_hashtag
from searchik.topics.snapshot import parse_snapshot, strip_inline_bold

logger = get_logger(__name__)

TELEGRAM_MESSAGE_MAX = 4096
TOPIC_TITLE_MAX = 80
_MINI_APP_LINK_LABEL = "Поисковичке"
_ELLIPSIS = "…"
_DATE_HEADLINE_DELIMITER = " · "

_MARKDOWN_SPECIAL = re.compile(r"([_*\[\]()~`>#+\-=|{}.!])")
_BOLD_SEG_RE = re.compile(r"\*\*(.+?)\*\*")


def escape_md(value: str) -> str:
    text = value.replace("\\", "\\\\")
    return _MARKDOWN_SPECIAL.sub(r"\\\1", text)


def format_inline_md(value: str) -> str:
    """Keep **bold** terms; escape everything else for MarkdownV2."""
    parts: list[str] = []
    pos = 0
    for match in _BOLD_SEG_RE.finditer(value):
        parts.append(escape_md(value[pos : match.start()]))
        parts.append(f"*{escape_md(match.group(1))}*")
        pos = match.end()
    parts.append(escape_md(value[pos:]))
    return "".join(parts)


def truncate_title(prompt: str, max_len: int = TOPIC_TITLE_MAX) -> str:
    text = " ".join(prompt.split())
    if len(text) <= max_len:
        return text
    if max_len <= 1:
        return _ELLIPSIS
    return text[: max_len - 1].rstrip(" .,;:—-") + _ELLIPSIS


def _topic_title_md(prompt: str) -> str:
    """Full user topic in digest headers (topic prompts are capped in API)."""
    text = " ".join((prompt or "").split())
    return escape_md(text)


def _escape_link_url(url: str) -> str:
    return url.replace("\\", "\\\\").replace(")", "\\)")


def _inline_link(label: str, url: str) -> str:
    return f"[{escape_md(label)}]({_escape_link_url(url)})"


def _source_link_label(label: str | None, url: str) -> str:
    cleaned = (label or "").strip()
    if cleaned and cleaned.lower() not in {"источник", "source"}:
        return cleaned
    try:
        from urllib.parse import urlparse

        host = urlparse(url).netloc.removeprefix("www.")
        return host or url
    except Exception:
        return url


def _should_show_conclusion(fact: str, conclusion: str | None) -> bool:
    if not conclusion or not conclusion.strip():
        return False
    fact_norm = " ".join(fact.lower().split())
    concl_norm = " ".join(conclusion.lower().split())
    if not concl_norm:
        return False
    if concl_norm == fact_norm:
        return False
    # Hide only when the headline already contains the full conclusion text.
    if concl_norm in fact_norm:
        return False
    return True


def _headline_md(fact: str) -> str:
    text = fact.strip()
    if not text:
        return ""
    if "**" in text:
        return format_inline_md(text)
    return f"*{escape_md(text)}*"


_VYVOD_PREFIX_RE = re.compile(r"^вывод\s*:\s*", re.IGNORECASE)


def _normalize_conclusion_text(text: str) -> str:
    stripped = text.strip()
    if not stripped:
        return ""
    return _VYVOD_PREFIX_RE.sub("", stripped).strip()


def _blockquote(text: str) -> str:
    content = strip_inline_bold(_normalize_conclusion_text(text))
    if not content:
        return ""
    return f">{escape_md(content)}"


def _format_item_source(item) -> str | None:
    if not item.source_url:
        return None
    label = _source_link_label(item.source_label, item.source_url)
    link = _inline_link(label, item.source_url)
    return f"_{link}_"


def _format_headline_line(item) -> str:
    headline = _headline_md(item.fact or "")
    if not headline:
        return ""
    if item.date:
        delim = escape_md(_DATE_HEADLINE_DELIMITER)
        return f"_{escape_md(item.date)}_{delim}{headline}"
    return headline


def _format_item_block(item) -> str:
    """Media-style card: date · headline, blockquote conclusion, italic source."""
    lines: list[str] = []
    headline_line = _format_headline_line(item)
    if headline_line:
        lines.append(headline_line)

    if item.conclusion and item.conclusion.strip():
        if _should_show_conclusion(item.fact or "", item.conclusion):
            quote = _blockquote(item.conclusion)
            if quote:
                lines.append(quote)

    source_line = _format_item_source(item)
    if source_line:
        lines.append(source_line)
    return "\n".join(lines)


def format_result_body(body: str) -> str:
    parsed = parse_snapshot(body)
    if parsed.plain is not None:
        return escape_md(parsed.plain) if parsed.plain else ""

    blocks = [_format_item_block(item) for item in parsed.items]
    return "\n\n".join(blocks)


def _clip_body(body_md: str, budget: int) -> str:
    if budget <= 0:
        return ""
    if len(body_md) <= budget:
        return body_md

    marker = escape_md(_ELLIPSIS)
    soft = max(0, budget - len(marker) - 1)
    kept: list[str] = []
    used = 0
    for line in body_md.splitlines():
        need = len(line) if not kept else len(line) + 1
        if used + need > soft:
            break
        kept.append(line)
        used += need

    if not kept:
        return body_md[: max(0, budget - len(marker))] + marker

    return "\n".join(kept) + "\n" + marker


def _category_hashtag_md(category_tag: str | None) -> str:
    label = category_telegram_hashtag(category_tag)
    if not label:
        return ""
    emoji = category_telegram_emoji(category_tag)
    prefix = f"{emoji} " if emoji else ""
    return f"{escape_md(prefix)}\\#{escape_md(label)}"


def _digest_header(heading: str, prompt: str, category_tag: str | None) -> str:
    """Heading, topic line, optional hashtag on the next line, then a blank line before body."""
    title = _topic_title_md(prompt)
    lines = [heading, f"_{title}_"]
    tag = _category_hashtag_md(category_tag)
    if tag:
        lines.append(tag)
    return "\n".join(lines) + "\n\n"


def _bot_startapp_url(bot_username: str) -> str:
    user = bot_username.lstrip("@").strip()
    return f"https://t.me/{user}?startapp"


def _message_footer(bot_username: str | None = None) -> str:
    username = (bot_username or get_settings().bot_username).lstrip("@").strip()
    if not username:
        return ""
    prefix = escape_md("Ищи новости по своей теме в ")
    link = _inline_link(_MINI_APP_LINK_LABEL, _bot_startapp_url(username))
    return f"\n\n{prefix}{link}"


def _compose(
    header: str,
    body: str,
    *,
    bot_username: str | None = None,
) -> str:
    footer = _message_footer(bot_username)
    body_md = format_result_body(body)
    reserved = len(header) + len(footer)
    budget = max(0, TELEGRAM_MESSAGE_MAX - reserved)
    return header + _clip_body(body_md, budget) + footer


def message_found(
    prompt: str,
    body: str,
    category_tag: str | None = None,
    *,
    bot_username: str | None = None,
) -> str:
    header = _digest_header("🔎 *Что нашлось*", prompt, category_tag)
    return _compose(header, body, bot_username=bot_username)


def message_watching(
    prompt: str,
    category_tag: str | None = None,
    *,
    bot_username: str | None = None,
) -> str:
    title = _topic_title_md(prompt)
    watch_lines = [
        "👀 *Следим*",
        escape_md("Напишу, когда появится новое."),
        f"_{title}_",
    ]
    tag = _category_hashtag_md(category_tag)
    if tag:
        watch_lines.append(tag)
    text = "\n".join(watch_lines) + _message_footer(bot_username)
    if len(text) <= TELEGRAM_MESSAGE_MAX:
        return text
    return text[:TELEGRAM_MESSAGE_MAX]


def message_update(
    prompt: str,
    summary: str,
    category_tag: str | None = None,
    *,
    bot_username: str | None = None,
) -> str:
    header = _digest_header("✨ *Есть новое*", prompt, category_tag)
    return _compose(header, summary, bot_username=bot_username)


async def send_telegram_plain_message(
    bot_token: str,
    chat_id: int,
    text: str,
) -> bool:
    """Admin / stats: plain text without MarkdownV2."""
    if chat_id <= 1:
        logger.warning(
            "Skip Telegram notify: invalid chat_id=%s",
            chat_id,
        )
        return False

    payload_text = text if len(text) <= TELEGRAM_MESSAGE_MAX else text[:TELEGRAM_MESSAGE_MAX]

    url = f"https://api.telegram.org/bot{bot_token}/sendMessage"
    payload = {
        "chat_id": chat_id,
        "text": payload_text,
        "disable_web_page_preview": True,
    }
    try:
        async with httpx.AsyncClient(timeout=30.0) as client:
            response = await client.post(url, json=payload)
    except httpx.HTTPError:
        logger.exception("Telegram plain send network error chat_id=%s", chat_id)
        return False

    if response.status_code >= 400:
        logger.error(
            "Telegram plain send failed chat_id=%s: %s %s",
            chat_id,
            response.status_code,
            response.text,
        )
        return False

    logger.info("Telegram plain message sent chat_id=%s", chat_id)
    return True


async def send_telegram_message(
    bot_token: str,
    chat_id: int,
    text: str,
    *,
    silent: bool = False,
) -> bool:
    if chat_id <= 1:
        logger.warning(
            "Skip Telegram notify: invalid chat_id=%s (set DEBUG_TELEGRAM_ID for local)",
            chat_id,
        )
        return False

    payload_text = text if len(text) <= TELEGRAM_MESSAGE_MAX else text[:TELEGRAM_MESSAGE_MAX]

    url = f"https://api.telegram.org/bot{bot_token}/sendMessage"
    payload = {
        "chat_id": chat_id,
        "text": payload_text,
        "parse_mode": "MarkdownV2",
        "disable_web_page_preview": True,
        "disable_notification": silent,
    }
    try:
        async with httpx.AsyncClient(timeout=30.0) as client:
            response = await client.post(url, json=payload)
    except httpx.HTTPError:
        logger.exception("Telegram sendMessage network error chat_id=%s", chat_id)
        return False

    if response.status_code >= 400:
        logger.error(
            "Telegram sendMessage failed chat_id=%s: %s %s",
            chat_id,
            response.status_code,
            response.text,
        )
        return False

    logger.info("Telegram message sent chat_id=%s", chat_id)
    return True
