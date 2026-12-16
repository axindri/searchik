from searchik.topics.rules import is_terse_topic_prompt
from searchik.yandex.prompts import search_system_prompt, search_user_message
from searchik.yandex.terse_topic import terse_topic_prompt_block


def test_is_terse_topic_prompt_short_labels() -> None:
    assert is_terse_topic_prompt("Йога")
    assert is_terse_topic_prompt("Спорт")
    assert is_terse_topic_prompt("Машины")
    assert is_terse_topic_prompt("новости IT")


def test_is_terse_topic_prompt_long_brief() -> None:
    text = (
        "Выход новой серии сериала «Доктор Кто» на стриминге BBC и даты релиза в России"
    )
    assert not is_terse_topic_prompt(text)


def test_terse_block_in_search_prompts() -> None:
    block = terse_topic_prompt_block("Йога")
    assert "последние новости" in block.lower()
    assert "Йога" in block
    system = search_system_prompt(user_prompt="Спорт", agent_mode=False)
    assert "КОРОТКАЯ ФОРМУЛИРОВКА" in system
    assert "КОРОТКАЯ ФОРМУЛИРОВКА" not in search_system_prompt(
        user_prompt="Спорт", agent_mode=True
    )
    user = search_user_message("Спорт")
    assert "УТОЧНЕНИЕ ДЛЯ ЭТОГО ЗАПРОСА" in user


def test_terse_block_omitted_for_long_prompt() -> None:
    long_prompt = "Изменения котировок акций Сбербанка и дивидендная политика на 2026 год"
    assert terse_topic_prompt_block(long_prompt) == ""
    user = search_user_message(long_prompt)
    assert "УТОЧНЕНИЕ ДЛЯ ЭТОГО ЗАПРОСА" not in user