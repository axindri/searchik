export const API_PATHS = {
  health: "/api/health",
  authTelegram: "/api/auth/telegram",
  me: "/api/me",
} as const;

export const TELEGRAM_INIT_DATA_HEADER = "X-Telegram-Init-Data";

export const DEBUG_INIT_DATA = "debug";

export const TELEGRAM_BOT_USERNAME = "searc4ik_bot";

export const TELEGRAM_BOT_URL = `https://t.me/${TELEGRAM_BOT_USERNAME}?startapp`;
