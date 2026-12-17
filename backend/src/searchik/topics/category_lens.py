from __future__ import annotations

from searchik.topics.constants import TOPIC_CATEGORY_TAGS

# Keep labels in sync with frontend `topicCategories.ts` (hashtag field).
# Hashtag labels for Telegram search — keep in sync with frontend `topicCategories.ts` (`hashtag`).
# Chip emojis — keep in sync with frontend `topicCategories.ts` (`emoji`).
TOPIC_CATEGORY_EMOJIS: dict[str, str] = {
    "sport": "⚽",
    "politics": "🏛️",
    "it": "💻",
    "finance": "💰",
    "travel": "✈️",
    "food": "🍳",
    "music": "🎵",
    "cinema": "🎬",
    "health": "🩺",
    "education": "📚",
    "business": "💼",
    "science": "🔬",
    "games": "🎮",
    "auto": "🚗",
}

TOPIC_CATEGORY_HASHTAGS: dict[str, str] = {
    "sport": "Спорт",
    "politics": "Политика",
    "it": "IT",
    "finance": "Финансы",
    "travel": "Путешествия",
    "food": "Еда",
    "music": "Музыка",
    "cinema": "Кино",
    "health": "Здоровье",
    "education": "Образование",
    "business": "Бизнес",
    "science": "Наука",
    "games": "Игры",
    "auto": "Авто",
}

TOPIC_CATEGORY_LABELS: dict[str, str] = {
    "sport": "Спорт",
    "politics": "Политика",
    "it": "IT",
    "finance": "Финансы",
    "travel": "Путешествия",
    "food": "Еда",
    "music": "Музыка",
    "cinema": "Кино",
    "health": "Здоровье",
    "education": "Образование",
    "business": "Бизнес",
    "science": "Наука",
    "games": "Игры",
    "auto": "Авто",
}

# Search/reasoning lens per category (Russian — model-facing).
TOPIC_CATEGORY_LENS: dict[str, str] = {
    "sport": (
        "Угол: спортивные события, счёт, таблицы, трансферы, травмы, регламент. "
        "Источники: спортивные СМИ, лиги, официальные клубы. "
        "«Вывод:» — тренд сезона, риски, что смотреть дальше для болельщика."
    ),
    "politics": (
        "Угол: решения власти, законы, выборы, международные отношения, заявления официальных лиц. "
        "Источники: федеральные СМИ, ведомства, официальные публикации. "
        "«Вывод:» — последствия для граждан и ближайший политический контекст."
    ),
    "it": (
        "Угол: технологии, софт, железо, AI, кибербезопасность, релизы продуктов. "
        "Источники: отраслевые издания, блоги компаний, документация. "
        "«Вывод:» — практическая польза и риски внедрения для пользователя."
    ),
    "finance": (
        "Угол: рынки, валюты, ставки, отчётность компаний, регуляторика. "
        "Источники: биржи, ЦБ, финансовые СМИ. "
        "«Вывод:» — что это значит для сбережений, долгов и экономической картины."
    ),
    "travel": (
        "Угол: маршруты, визы, безопасность, цены, правила въезда, авиакомпании. "
        "Источники: туроператоры, посольства, travel-СМИ. "
        "«Вывод:» — стоит ли планировать поездку сейчас и на что обратить внимание."
    ),
    "food": (
        "Угол: продукты, цены, ритейл, рестораны, регуляторика пищевой отрасли. "
        "Источники: ритейл, Роспотребнадзор, отраслевые медиа. "
        "«Вывод:» — для семейного бюджета и потребительских решений."
    ),
    "music": (
        "Угол: релизы, чарты, концерты, фестивали, права на музыку. "
        "Источники: лейблы, стриминги, музыкальные СМИ. "
        "«Вывод:» — культурный контекст и что стоит послушать/посетить."
    ),
    "cinema": (
        "Угол: премьеры, прокат, стриминги, сериалы, касса, фестивали. "
        "Источники: KinoPoisk, Okko, кинопресса. "
        "«Вывод:» — стоит ли смотреть и как это вписывается в медиаландшафт."
    ),
    "health": (
        "Угол: медицина, профилактика, эпидемиология, лекарства, регуляторика Минздрава. "
        "Источники: ведомства, медицинские издания, клинические рекомендации. "
        "«Вывод:» — осторожные выводы для здоровья без самодиагностики."
    ),
    "education": (
        "Угол: школы, вузы, ЕГЭ/ОГЭ, гранты, EdTech, реформа программ. "
        "Источники: Минобр, вузы, образовательные СМИ. "
        "«Вывод:» — для родителей и абитуриентов, что проверить дальше."
    ),
    "business": (
        "Угол: компании, сделки, инвестиции, стартапы, увольнения, рынок труда в бизнесе. "
        "Источники: деловая пресса, регуляторы, корпоративные релизы. "
        "«Вывод:» — для предпринимателя или инвестора в логике темы."
    ),
    "science": (
        "Угол: исследования, космос, открытия, публикации, гранты РАН/вузов. "
        "Источники: научные журналы, Роскосмос, университеты. "
        "«Вывод:» — значение для науки и техники без кликбейта."
    ),
    "games": (
        "Угол: релизы игр, патчи, киберспорт, турниры, платформы. "
        "Источники: издатели, стримы, игровая пресса. "
        "«Вывод:» — для игрока: мета, стоит ли возвращаться в игру."
    ),
    "auto": (
        "Угол: авторынок, цены на авто и топливо, ПДД, новинки, электромобили. "
        "Источники: дилеры, производители, авто-СМИ. "
        "«Вывод:» — для владельца/покупателя в контексте темы."
    ),
}


def _lens_for_search(lens: str) -> str:
    """Drop rigid «Источники:» lines — they make the model refuse answers too often."""
    angle = lens.split("Источники:", 1)[0].strip()
    vyvod = ""
    if "«Вывод:" in lens:
        vyvod = lens.split("«Вывод:", 1)[1].strip()
        vyvod = f"«Вывод: {vyvod}" if vyvod else ""
    parts = [p for p in (angle, vyvod) if p]
    return " ".join(parts)


def category_telegram_hashtag(category_tag: str | None) -> str | None:
    """Label for #hashtag in Telegram digests (searchable in chat history)."""
    if not category_tag or category_tag not in TOPIC_CATEGORY_TAGS:
        return None
    return TOPIC_CATEGORY_HASHTAGS.get(category_tag)


def category_telegram_emoji(category_tag: str | None) -> str | None:
    if not category_tag or category_tag not in TOPIC_CATEGORY_TAGS:
        return None
    return TOPIC_CATEGORY_EMOJIS.get(category_tag)


def category_prompt_block(category_tag: str | None, *, for_search: bool = False) -> str:
    if not category_tag or category_tag not in TOPIC_CATEGORY_TAGS:
        return ""
    label = TOPIC_CATEGORY_LABELS.get(category_tag, category_tag)
    lens = TOPIC_CATEGORY_LENS.get(category_tag)
    if not lens:
        return ""
    lens_text = _lens_for_search(lens) if for_search else lens
    return (
        "ТЕМАТИКА (усиливает поиск и рассуждение; не заменяет <user_topic>):\n"
        f"«{label}»\n"
        f"{lens_text}\n"
        "Формулировка в <user_topic> остаётся главным запросом; тематика задаёт угол отбора и смысл "
        "блоков «Вывод:», но не сужай веб-поиск только до узких нишевых сайтов.\n"
        "Если по <user_topic> есть свежие факты в общих СМИ или отраслевых изданиях — верни пять "
        "пунктов; не отвечай «нового не найдено» только из‑за несовпадения с идеальным «уголом» тематики.\n"
    )