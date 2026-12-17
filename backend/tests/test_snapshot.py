from searchik.topics.snapshot import parse_snapshot


def test_parse_date_fact_and_source() -> None:
    parsed = parse_snapshot(
        "• [05.03.2026] Вышла **5 серия** — источник: https://www.kinopoisk.ru/film/123\n"
        "• Без даты — источник: КиноПоиск"
    )
    assert parsed.plain is None
    assert len(parsed.items) == 2
    assert parsed.items[0].date == "05.03.2026"
    assert "**5 серия**" in parsed.items[0].fact
    assert parsed.items[0].source_url == "https://www.kinopoisk.ru/film/123"
    assert parsed.items[1].date is None
    assert parsed.items[1].source_label == "КиноПоиск"
    assert parsed.items[1].source_url is None


def test_parse_inline_bold_and_conclusion() -> None:
    parsed = parse_snapshot(
        "• Премьера **12 марта**. Вывод: стоит подождать — источник: КиноПоиск"
    )
    item = parsed.items[0]
    assert "**12 марта**" in item.fact
    assert item.conclusion == "стоит подождать"
    assert item.source_label == "КиноПоиск"


def test_split_lede_without_vyvod_label() -> None:
    parsed = parse_snapshot(
        "• [08.12.2026] Релиз Python 3.15.3. "
        "Опубликован стабильный релиз с исправлениями — источник: https://python.org/x"
    )
    item = parsed.items[0]
    assert item.fact == "Релиз Python 3.15.3"
    assert item.conclusion is not None
    assert item.conclusion.startswith("Опубликован")


def test_conclusion_strips_bold_markers() -> None:
    parsed = parse_snapshot(
        "• Факт. Вывод: рост **IMOEX** на **1,2%** — источник: https://rbc.ru/x"
    )
    item = parsed.items[0]
    assert item.conclusion == "рост IMOEX на 1,2%"
    assert "**" not in (item.conclusion or "")


def test_sort_items_newest_first() -> None:
    parsed = parse_snapshot(
        "• [01.01.2026] Старая\n"
        "• [15.03.2026] Свежая\n"
        "• Без даты\n"
        "• [10.02.2026] Средняя"
    )
    assert [item.date for item in parsed.items] == [
        "15.03.2026",
        "10.02.2026",
        "01.01.2026",
        None,
    ]


def test_parse_refusal_as_plain() -> None:
    text = "Эта тема недоступна: нельзя следить за запрещённым контентом."
    parsed = parse_snapshot(text)
    assert parsed.items == []
    assert parsed.plain == text
