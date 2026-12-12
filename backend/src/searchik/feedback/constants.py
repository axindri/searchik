FEEDBACK_MESSAGE_MAX_LENGTH = 500

# preset_key -> Russian label (served by GET /api/feedback/presets)
FEEDBACK_PRESETS: dict[str, str] = {
    "search_results": "Поиск: результаты неполные или неточные",
    "topic_irrelevant": "В сводке много нерелевантного по теме",
    "topic_answer": "Сводка неверная или устарела",
    "topic_schedule": "Проверка темы не срабатывает или опаздывает",
    "chat_delivery": "В чат не приходит сообщение по теме",
    "snapshot_format": "Сводку неудобно читать (формат, длина, источники)",
}

PRESET_KEYS = frozenset(FEEDBACK_PRESETS.keys())