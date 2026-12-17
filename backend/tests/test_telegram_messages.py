from searchik.telegram.messages import (
    TELEGRAM_MESSAGE_MAX,
    TOPIC_TITLE_MAX,
    escape_md,
    format_inline_md,
    format_result_body,
    message_found,
    message_update,
    truncate_title,
)


def test_escape_md_escapes_reserved() -> None:
    assert escape_md("a_b*c.") == r"a\_b\*c\."


def test_format_inline_md_keeps_bold_terms() -> None:
    assert format_inline_md("Вышла **5 серия** сезона") == (
        r"Вышла *5 серия* сезона"
    )


def test_truncate_title_adds_ellipsis() -> None:
    short = "короткая тема"
    assert truncate_title(short) == short
    long = "а" * (TOPIC_TITLE_MAX + 40)
    clipped = truncate_title(long)
    assert clipped.endswith("…")
    assert len(clipped) == TOPIC_TITLE_MAX


def test_format_body_shows_source_like_conclusion() -> None:
    body = (
        "• [05.03.2026] Fact **one**. Extra detail — источник: https://www.kinopoisk.ru/film/1\n"
        "• Fact **three**. Вывод: important — источник: https://news.test/x"
    )
    out = format_result_body(body)
    assert "*one*" in out
    assert "Extra detail" in out.replace("\\", "")
    assert "important" in out.replace("\\", "")
    assert "[kinopoisk\\.ru](https://www.kinopoisk.ru/film/1)" in out
    assert "[news\\.test](https://news.test/x)" in out
    first_block, second_block = out.split("\n\n", 1)
    assert "*one*" in first_block
    assert "_05\\.03\\.2026_" in first_block
    assert r"\·" in first_block or "·" in first_block.replace("\\", "")
    assert first_block.index("_05") < first_block.index("*one*")
    assert ">important" in second_block.replace("\\", "") or ">important" in second_block


def test_blockquote_when_headline_words_repeat_in_conclusion() -> None:
    body = (
        "• [08.12.2026] Релиз Python 3.15.3. "
        "Вывод: Опубликован стабильный релиз Python 3.15.3, содержащий исправления. "
        "— источник: https://python.org/x"
    )
    out = format_result_body(body)
    assert ">Опубликован" in out.replace("\\", "")


def test_blockquote_strips_bold_in_conclusion() -> None:
    body = "• Headline. Вывод: тренд **BTC** держится — источник: https://x.com/a"
    out = format_result_body(body)
    assert "BTC" in out.replace("\\", "")
    assert "**" not in out
    assert r"\*\*" not in out


def test_digest_shows_full_topic_prompt() -> None:
    long_prompt = "уникальная " + "очень длинная " * 25 + "концовка"
    text = message_found(long_prompt, "• пункт", bot_username="")
    plain = text.replace("\\", "")
    assert "концовка" in plain
    assert "уникальная" in plain


def test_message_found_uses_markdownv2_heading() -> None:
    text = message_found(
        "topic!",
        "• **item** news — источник: https://a.com/path",
        bot_username="my_bot",
    )
    assert text.startswith("🔎 *Что нашлось*")
    assert r"_topic\!_" in text
    assert "*item*" in text
    assert "[a\\.com](https://a.com/path)" in text


def test_message_hashtag_right_after_topic_line() -> None:
    text = message_found(
        "тема",
        "• пункт — источник: https://a.com/x",
        "it",
        bot_username="",
    )
    assert r"\#IT" in text or "#IT" in text.replace("\\", "")
    topic_block = text.split("•", 1)[0]
    assert "_тема_" in topic_block
    assert r"\#IT" in topic_block
    assert "💻" in topic_block
    assert "\n\n\\#IT" not in text and "\n\n#IT" not in text.replace("\\", "")


def test_message_footer_links_to_mini_app() -> None:
    text = message_found(
        "t",
        "• x — источник: https://a.com",
        bot_username="my_bot",
    )
    plain = text.replace("\\", "")
    assert "ищи новости по своей теме в" in plain
    assert "Поисковичке" in plain
    assert "https://t.me/my_bot?startapp" in text


def test_message_update_same_body_format() -> None:
    text = message_update(
        "t",
        "• **New** — источник: https://b.com/story",
        bot_username="",
    )
    assert "✨ *Есть новое*" in text
    assert "*New*" in text
    assert "[b\\.com](https://b.com/story)" in text


def test_message_fits_telegram_limit() -> None:
    title = "тема " + ("длинная " * 40)
    bullets = "\n".join(
        f"• пункт {i} про детали — источник: https://example.com/item/{i}"
        for i in range(80)
    )
    text = message_found(title, bullets, bot_username="bot")
    assert len(text) <= TELEGRAM_MESSAGE_MAX
    assert "длинная длинная" in text.replace("\\", "")
