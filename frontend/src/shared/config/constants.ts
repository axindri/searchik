import { settings } from "@/shared/lib/settings";

export const API_PATHS = {
  health: "/api/health",
  authTelegram: "/api/auth/telegram",
  me: "/api/me",
  meNotificationSettings: "/api/me/notification-settings",
  topics: "/api/topics",
  feedback: "/api/feedback",
  adminUsers: "/api/admin/users",
  adminTopics: "/api/admin/topics",
} as const;

export const TELEGRAM_INIT_DATA_HEADER = "X-Telegram-Init-Data";

export const DEBUG_INIT_DATA = "debug";

export const TELEGRAM_BOT_USERNAME = settings.botUsername;

export const TELEGRAM_BOT_URL = `https://t.me/${TELEGRAM_BOT_USERNAME}?startapp`;

export const HOUR_INTERVAL = {
  min: 1,
  max: 24,
  step: 1,
} as const;

export const DAY_INTERVAL = {
  min: 1,
  max: 30,
  step: 1,
} as const;

/** Keep in sync with backend `topics/constants.py`. */
/** Topics list pagination (user topics + admin topics tab). */
export const TOPICS_LIST_PAGE_SIZE = 5;

export const TOPIC_PROMPT_MIN_LENGTH = 3;
export const TOPIC_PROMPT_MAX_LENGTH = 400;
/** Collapsed topic title in cards, delete confirm, feedback select. */
export const TOPIC_PROMPT_PREVIEW_MAX_CHARS = 100;

/** Shorter labels in feedback topic dropdown. */
export const FEEDBACK_TOPIC_PROMPT_PREVIEW_MAX_CHARS = 80;

/** Keep in sync with backend `feedback/constants.py`. */
export const FEEDBACK_MESSAGE_MAX_LENGTH = 500;