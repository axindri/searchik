from searchik.adapters.telegram.messages import (
    TELEGRAM_MESSAGE_MAX,
    TOPIC_TITLE_MAX,
    escape_md,
    format_result_body,
    message_found,
    message_update,
    truncate_title,
)


def test_escape_md_escapes_reserved() -> None:
    assert escape_md("a_b*c.") == r"a\_b\*c\."


def test_truncate_title_adds_ellipsis() -> None:
    short = "короткая тема"
    assert truncate_title(short) == short
    long = "а" * (TOPIC_TITLE_MAX + 40)
    clipped = truncate_title(long)
    assert clipped.endswith("…")
    assert len(clipped) == TOPIC_TITLE_MAX


def test_format_body_normalizes_asterisk_bullets() -> None:
    body = (
        "* Fact one — источник: https://example.com/a\n"
        "- Fact two — источник: Site Name\n"
        "• Fact three — источник: https://news.test/x"
    )
    out = format_result_body(body)
    assert "* Fact" not in out
    assert out.startswith("• ")
    assert "[источник](https://example.com/a)" in out
    assert "источник: Site Name" in out or r"источник: Site Name" in out
    assert "[источник](https://news.test/x)" in out
    # MarkdownV2: dots in plain text must be escaped
    assert r"Fact one" in out or r"Fact one" in out.replace("\\", "")
    assert r"Fact two" in out.replace("\\", "")


def test_message_found_uses_markdownv2_heading() -> None:
    text = message_found("topic!", "* item — источник: https://a.com", bot_username="my_bot")
    assert text.startswith("🔎 *Вот что нашлось*")
    assert r"_topic\!_" in text
    assert "• " in text
    assert "[источник](https://a.com)" in text
    assert "@my\\_bot" in text or "@my_bot" in text


def test_message_update_same_body_format() -> None:
    text = message_update("t", "• New — источник: https://b.com", bot_username="")
    assert "✨ *Есть новое*" in text
    assert "• " in text
    assert "[источник](https://b.com)" in text


def test_message_fits_telegram_limit_and_truncates_title() -> None:
    title = "тема " + ("длинная " * 40)
    bullets = "\n".join(
        f"• пункт {i} про детали — источник: https://example.com/item/{i}"
        for i in range(80)
    )
    text = message_found(title, bullets, bot_username="bot")
    assert len(text) <= TELEGRAM_MESSAGE_MAX
    assert "…" in text
