import { DEBUG_INIT_DATA } from "@/shared/config/constants";

export type InitDataMeta = {
  source: "telegram" | "debug";
  authDate: Date | null;
  queryId: string | null;
  chatType: string | null;
  chatInstance: string | null;
  startParam: string | null;
  tgUser: TelegramWebAppUser | null;
};

function readUnsafeUser(): TelegramWebAppUser | null {
  const unsafe = window.Telegram?.WebApp?.initDataUnsafe?.user;
  if (!unsafe?.id) {
    return null;
  }
  return unsafe;
}

export function getInitDataMeta(initData: string): InitDataMeta {
  if (!initData || initData === DEBUG_INIT_DATA) {
    return {
      source: "debug",
      authDate: null,
      queryId: null,
      chatType: null,
      chatInstance: null,
      startParam: null,
      tgUser: readUnsafeUser(),
    };
  }

  const params = new URLSearchParams(initData);
  let tgUser: TelegramWebAppUser | null = null;
  const rawUser = params.get("user");
  if (rawUser) {
    try {
      tgUser = JSON.parse(rawUser) as TelegramWebAppUser;
    } catch {
      tgUser = readUnsafeUser();
    }
  } else {
    tgUser = readUnsafeUser();
  }

  const authRaw = params.get("auth_date");
  const authDate =
    authRaw && /^\d+$/.test(authRaw) ? new Date(Number(authRaw) * 1000) : null;

  return {
    source: "telegram",
    authDate,
    queryId: params.get("query_id"),
    chatType: params.get("chat_type"),
    chatInstance: params.get("chat_instance"),
    startParam: params.get("start_param"),
    tgUser,
  };
}

export function formatInitDataDate(date: Date | null): string | null {
  if (!date) {
    return null;
  }
  return date.toLocaleString("ru-RU", {
    dateStyle: "medium",
    timeStyle: "short",
  });
}