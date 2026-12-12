FEEDBACK_MESSAGE_MAX_LENGTH = 500

# preset_key -> Russian label (served by GET /api/feedback/presets)
FEEDBACK_PRESETS: dict[str, str] = {
    "search_results": "Поиск: результаты неполные или неточные",
    "topic_answer": "Тема: сводка неверная или устарела",
    "topic_schedule": "Тема: проверка не срабатывает или опаздывает",
    "chat_delivery": "В чат не приходит сообщение по теме",
    "auth_telegram": "Не удаётся войти через Telegram",
    "ui_miniapp": "Ошибка или неудобство в мини-приложении",
}

PRESET_KEYS = frozenset(FEEDBACK_PRESETS.keys())