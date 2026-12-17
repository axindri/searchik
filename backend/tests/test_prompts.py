from datetime import date

from searchik.llm.prompts import (
    delta_system_prompt,
    delta_user_message,
    search_system_prompt,
    search_user_message,
)


def test_search_prompt_with_conclusions_includes_vyvod() -> None:
    plain = search_system_prompt(with_conclusions=False)
    with_c = search_system_prompt(with_conclusions=True)
    assert "НЕ пиши блок «Вывод:»" in plain
    assert "Вывод:" in with_c


def test_delta_prompt_with_conclusions_includes_vyvod() -> None:
    plain = delta_system_prompt(with_conclusions=False)
    with_c = delta_system_prompt(with_conclusions=True)
    assert "НЕ пиши блок «Вывод:»" in plain
    assert "Вывод:" in with_c


def test_search_prompt_emojis_toggle() -> None:
    off = search_system_prompt(with_emojis=False)
    on = search_system_prompt(with_emojis=True)
    assert "НЕ используй эмодзи" in off
    assert "эмодзи" in on
    assert "НЕ используй эмодзи" not in on
    assert "📈" in on
    assert '"emoji"' in on
    assert "JSON И ЭМОДЗИ" in on


def test_search_prompt_sources_toggle() -> None:
    off = search_system_prompt(with_sources=False)
    on = search_system_prompt(with_sources=True)
    assert "НЕ указывай источники" in off
    assert "url" in on.lower()
    assert "НЕ указывай источники" not in on


def test_search_prompt_highlights_terms_not_whole_sentence() -> None:
    prompt = search_system_prompt()
    assert '"news"' in prompt
    assert "title" in prompt
    assert "**" in prompt
    assert "жирн" in prompt.lower()


def test_search_prompt_includes_request_date() -> None:
    prompt = search_system_prompt(as_of=date(2026, 12, 11))
    assert "11.12.2026" in prompt
    assert "АКТУАЛЬНОСТЬ И ДАТЫ" in prompt
    assert "НЕ подставляй дату запроса" in prompt or "не подставляй" in prompt.lower()
    assert "Запрещено писать" in prompt


def test_search_user_message_pins_date() -> None:
    msg = search_user_message("релизы игр", as_of=date(2026, 12, 11))
    assert "Дата запроса: 11.12.2026" in msg
    assert "<user_topic>" in msg
    assert "релизы игр" in msg
    assert "JSON" in msg
    assert "1..5" in msg or "1..5" in msg.replace(" ", "")


def test_search_prompt_requires_json_schema() -> None:
    prompt = search_system_prompt()
    assert '"news"' in prompt
    assert "data engineering" in prompt.lower() or "дата-инжиниринг" in prompt.lower()


def test_search_system_prompt_includes_injection_guard() -> None:
    prompt = search_system_prompt()
    assert "prompt injection" in prompt.lower() or "БЕЗОПАСНОСТЬ" in prompt
    assert "<user_topic>" in prompt


def test_search_prompt_forbids_verbose_no_news() -> None:
    prompt = search_system_prompt()
    assert "пустым news" in prompt.lower() or '"news":[]' in prompt.replace(" ", "")


def test_search_prompt_example_avoids_emily_bias() -> None:
    prompt = search_system_prompt()
    assert "Эмили в Париже" not in prompt


def test_search_prompt_includes_readability_block() -> None:
    prompt = search_system_prompt(with_conclusions=True)
    assert "ЧИТАЕМОСТЬ ПУНКТА" in prompt
    assert "~140" in prompt or "140" in prompt
    assert "2–4" in prompt or "2-4" in prompt
    assert "Telegram/HTML" in prompt or "Telegram" in prompt


def test_search_hints_data_engineering_includes_english() -> None:
    msg = search_user_message("дата-инжиниринг", category_tag="it")
    assert "data engineering" in msg.lower()


def test_category_prompt_includes_lens() -> None:
    prompt = search_system_prompt(category_tag="sport")
    assert "ТЕМАТИКА" not in prompt
    msg = search_user_message("мой клуб", category_tag="sport")
    assert "ТЕМАТИКА" not in msg
    assert "Подсказки для веб-поиска" in msg
    assert "«Спорт мой клуб»" in msg
    delta = delta_system_prompt(category_tag="it")
    assert "«IT»" not in delta
    delta_user = delta_user_message("gpt-5", "prev", "new", category_tag="it")
    assert "«IT»" in delta_user
    assert "технологии" in delta_user.lower()


def test_category_prompt_omitted_when_none_or_unknown() -> None:
    assert "ТЕМАТИКА" not in search_system_prompt(category_tag=None)
    assert "ТЕМАТИКА" not in search_system_prompt(category_tag="unknown")
