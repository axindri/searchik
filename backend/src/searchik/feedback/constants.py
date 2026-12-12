FEEDBACK_MESSAGE_MAX_LENGTH = 500

# preset_key -> Russian label (UI may mirror in copy.ts)
FEEDBACK_PRESETS: dict[str, str] = {
    "incomplete": "Тема раскрыта не полностью",
    "off_topic": "Не по моему запросу",
    "wrong_answer": "Ответ неверный или устарел",
    "missing_news": "Не хватает важных новостей",
    "other_topic": "Нужна помощь с другой темой",
    "ui_issue": "Проблема в интерфейсе",
}

PRESET_KEYS = frozenset(FEEDBACK_PRESETS.keys())