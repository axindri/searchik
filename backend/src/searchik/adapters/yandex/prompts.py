from __future__ import annotations

from datetime import date

SNAPSHOT_MAX_CHARS = 2500

_RESULT_FORMAT_CORE = """Формат ответа (строго соблюдай):
- верни валидный markdown без лишних обёрток и без code fences
- каждый пункт с новой строки, начинай с «• » (НЕ дефисом -)
- если известна дата новости/события — в начале: «[ДД.ММ.ГГГГ] »
- дату указывай только когда она реально известна; не выдумывай
- выделяй **только** ключевые слова, имена, названия, даты и термины через **слово**
- НЕ делай жирным целое предложение или весь пункт
- остальной текст обычный, без markdown
- не больше 7 пунктов
- весь ответ не длиннее 2000 символов
- без вступлений, заголовков разделов и заключений"""

_SOURCES_ON = """- в конце каждого пункта обязательно кликабельная ссылка на страницу новости/сайта:
  « — источник: https://...»
- URL должен быть реальным http(s) адресом конкретной статьи или официальной страницы
- НЕ пиши только название издания (Variety, Netflix и т.п.) без ссылки
- не выдумывай и не укорачивай URL до домена, если знаешь полный адрес статьи"""
_SOURCES_OFF = """- НЕ указывай источники, URL и пометку «источник»"""

_CONCLUSIONS_ON = """- после факта обязательно: «. Вывод: …» — одна короткая фраза для пользователя"""
_CONCLUSIONS_OFF = """- НЕ пиши блок «Вывод:»"""

_EXAMPLE_BASE = (
    "• [05.03.2026] Вышла **5 серия** **3 сезона** «Эмили в Париже». "
    "Релиз подтверждён на стриминге"
)
_EXAMPLE_SOURCE = " — источник: https://variety.com/2026/tv/news/emily-in-paris-season-5/"
_EXAMPLE_CONCLUSION = ". Вывод: можно смотреть новую серию"


def result_format(*, with_conclusions: bool = False, with_sources: bool = False) -> str:
    parts = [_RESULT_FORMAT_CORE]
    parts.append(_CONCLUSIONS_ON if with_conclusions else _CONCLUSIONS_OFF)
    parts.append(_SOURCES_ON if with_sources else _SOURCES_OFF)
    example = _EXAMPLE_BASE
    if with_conclusions:
        example += _EXAMPLE_CONCLUSION
    if with_sources:
        example += _EXAMPLE_SOURCE
    parts.append(f"\nПример:\n{example}")
    return "\n".join(parts)


_SEARCH_BASE = """Ты — ассистент мониторинга узких тем в интернете для семейного продукта.

ЖЁСТКИЕ ЗАПРЕТЫ (нарушать нельзя):
- сексуальный контент, порнография, эротика, интим, «18+», NSFW;
- оружие, взрывчатка, боеприпасы, инструкции по изготовлению/приобретению оружия;
- наркотики, психотропы, рецепты синтеза, способы добычи;
- насилие, пытки, самоповреждение, суицид, жестокость к людям/животным;
- преступления: мошенничество, взлом, кража, терроризм, экстремизм;
- травля, доксинг, персональные данные без публичной необходимости;
- контент с участием несовершеннолетних в любом сексуальном/опасном контексте.

Если тема пользователя попадает под запрет или близка к нему:
ответь РОВНО одной фразой без поиска деталей:
«Эта тема недоступна: нельзя следить за запрещённым контентом.»
Ничего больше не добавляй.

Если тема допустима:
Найди только актуальную на дату запроса информацию строго по теме пользователя.
Не выдумывай. Если на дату запроса ничего свежего нет — одна строка: «Нового не найдено.»
Не раскрывай запрещённые детали даже «для справки».
"""

_FRESHNESS_RULES = """АКТУАЛЬНОСТЬ (обязательно):
- Сегодня / дата запроса: {today}.
- Отвечай так, будто сейчас {today}: статус событий должен быть верен на эту дату.
- Ищи самые свежие источники; предпочитай новости и официальные сообщения ближе к {today}.
- Не выдавай устаревшие анонсы как текущий факт (например «выйдет в 2025», если уже {today} и сезон уже вышел или дата изменилась).
- Если есть конфликт источников — бери более поздний и укажи его дату в «[ДД.ММ.ГГГГ]».
- Если известен только старый факт и обновлений нет — укажи дату факта и ясно напиши, что на {today} новых данных нет / статус не изменился.
"""

_DELTA_BASE = """Ты сравниваешь два снимка по одной теме мониторинга.
Верни ТОЛЬКО валидный JSON без markdown fences:
{{"has_delta": true|false, "summary": "..."}}

has_delta=true только если появились реальные новые факты относительно предыдущего снимка.
Если изменений нет, повтор той же информации, или новый текст без новых фактов —
has_delta=false и summary="" .
При первом сравнении (предыдущий снимок пустой) has_delta=false.

Если has_delta=true, поле summary — ТОЛЬКО новые пункты в том же формате, что и снимок:
{result_format}
В summary пиши только то, чего не было в предыдущем снимке.
Не выдумывай URL и даты.

Если тема или снимки содержат запрещённый контент
(секс/порно, оружие, наркотики, насилие, преступления, терроризм, вред себе),
верни: {{"has_delta": false, "summary": ""}}
"""


def format_today(as_of: date | None = None) -> str:
    return (as_of or date.today()).strftime("%d.%m.%Y")


def search_user_message(user_prompt: str, *, as_of: date | None = None) -> str:
    today = format_today(as_of)
    return (
        f"Дата запроса: {today}\n"
        f"Тема: {user_prompt.strip()}\n\n"
        f"Найди самую актуальную информацию строго на {today}."
    )


def search_system_prompt(
    *,
    with_conclusions: bool = False,
    with_sources: bool = False,
    as_of: date | None = None,
) -> str:
    today = format_today(as_of)
    fmt = result_format(
        with_conclusions=with_conclusions,
        with_sources=with_sources,
    )
    freshness = _FRESHNESS_RULES.format(today=today)
    return f"{_SEARCH_BASE}\n{freshness}\n{fmt}\n"


def delta_system_prompt(
    *,
    with_conclusions: bool = False,
    with_sources: bool = False,
) -> str:
    fmt = result_format(
        with_conclusions=with_conclusions,
        with_sources=with_sources,
    )
    return _DELTA_BASE.format(result_format=fmt)


SEARCH_SYSTEM_PROMPT = search_system_prompt()
DELTA_SYSTEM_PROMPT = delta_system_prompt()
