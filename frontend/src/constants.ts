export const API_PATHS = {
  health: "/api/health",
  authTelegram: "/api/auth/telegram",
  me: "/api/me",
  topics: "/api/topics",
} as const;

export const TELEGRAM_INIT_DATA_HEADER = "X-Telegram-Init-Data";

export const DEBUG_INIT_DATA = "debug";

export const TELEGRAM_BOT_USERNAME = "searc4ik_bot";

export const TELEGRAM_BOT_URL = `https://t.me/${TELEGRAM_BOT_USERNAME}?startapp`;

export const TOPIC_INTERVAL_OPTIONS = [
  { value: 1 as const, label: "Раз в час" },
  { value: 2 as const, label: "Раз в 2 часа" },
  { value: 24 as const, label: "Раз в сутки" },
];
