import { useEffect, useState } from "react";
import {
  Avatar,
  Button,
  Placeholder,
  Spinner,
  Text,
} from "@telegram-apps/telegram-ui";
import { loginLocalDebug, loginWithTelegram } from "./api";
import { DEBUG_INIT_DATA, TELEGRAM_BOT_URL } from "./constants";
import { TopicsPanel } from "./TopicsPanel";
import type { UserProfile } from "./types";
import { initTelegram } from "./telegram";

type Status = "loading" | "ready" | "error";

function displayName(user: UserProfile): string {
  const parts = [user.first_name, user.last_name].filter(Boolean);
  if (parts.length) {
    return parts.join(" ");
  }
  if (user.username) {
    return `@${user.username}`;
  }
  return `id ${user.telegram_id}`;
}

export function App() {
  const [status, setStatus] = useState<Status>("loading");
  const [user, setUser] = useState<UserProfile | null>(null);
  const [initData, setInitData] = useState(DEBUG_INIT_DATA);

  useEffect(() => {
    let cancelled = false;

    async function bootstrap() {
      try {
        const webApp = initTelegram();
        if (webApp?.initData) {
          const profile = await loginWithTelegram(webApp.initData);
          if (cancelled) {
            return;
          }
          setInitData(webApp.initData);
          setUser(profile);
          setStatus("ready");
          return;
        }

        const profile = await loginLocalDebug();
        if (cancelled) {
          return;
        }
        setInitData(DEBUG_INIT_DATA);
        setUser(profile);
        setStatus("ready");
      } catch {
        if (cancelled) {
          return;
        }
        setStatus("error");
      }
    }

    void bootstrap();
    return () => {
      cancelled = true;
    };
  }, []);

  if (status === "loading") {
    return (
      <div className="app app-loading">
        <Spinner size="l" />
        <Text>Вход…</Text>
      </div>
    );
  }

  if (status === "error" || !user) {
    return (
      <div className="app">
        <Placeholder
          header="Откройте в Telegram"
          description="Mini App работает внутри бота — там появится ваш профиль и темы мониторинга"
        >
          <Button
            Component="a"
            href={TELEGRAM_BOT_URL}
            target="_blank"
            rel="noopener noreferrer"
            size="l"
          >
            Открыть бота
          </Button>
        </Placeholder>
      </div>
    );
  }

  return (
    <div className="app">
      <header className="app-header">
        <div className="app-header-spacer" />
        <div className="account-chip">
          <div className="account-chip-text">
            <Text weight="2" className="account-chip-name">
              {displayName(user)}
            </Text>
            <Text className="account-chip-sub">
              {user.username ? `@${user.username}` : `id ${user.telegram_id}`}
            </Text>
          </div>
          <Avatar
            size={40}
            src={user.photo_url ?? undefined}
            acronym={displayName(user).slice(0, 2).toUpperCase()}
          />
        </div>
      </header>

      <TopicsPanel initData={initData} />
    </div>
  );
}
