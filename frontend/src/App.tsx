import { useEffect, useState } from "react";
import {
  Avatar,
  Button,
  Cell,
  List,
  Placeholder,
  Section,
  Spinner,
  Text,
  Title,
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
  const [error, setError] = useState<string | null>(null);
  const [user, setUser] = useState<UserProfile | null>(null);
  const [debugMode, setDebugMode] = useState(false);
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
        setDebugMode(true);
        setUser(profile);
        setStatus("ready");
      } catch (err) {
        if (cancelled) {
          return;
        }
        setError(err instanceof Error ? err.message : null);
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
      <div className="app centered">
        <Spinner size="l" />
        <Text>Вход…</Text>
      </div>
    );
  }

  if (status === "error" || !user) {
    return (
      <div className="app centered">
        <Placeholder
          header="Не удалось войти"
          description="Откройте приложение через Telegram-бота"
        >
          <Button
            Component="a"
            href={TELEGRAM_BOT_URL}
            target="_blank"
            rel="noopener noreferrer"
            size="l"
          >
            Открыть в Telegram
          </Button>
        </Placeholder>
        {error ? <Text className="error">{error}</Text> : null}
      </div>
    );
  }

  return (
    <div className="app">
      {debugMode ? (
        <div className="debug-banner">DEBUG: тестовый пользователь</div>
      ) : null}

      <Section>
        <div className="profile-card compact-profile">
          <Avatar
            className="avatar small-avatar"
            size={48}
            src={user.photo_url ?? undefined}
            acronym={displayName(user).slice(0, 2).toUpperCase()}
          />
          <div>
            <Title level="3" weight="2">
              {displayName(user)}
            </Title>
            <Text style={{ opacity: 0.7 }}>
              {debugMode ? "Локальный debug" : "Telegram"}
            </Text>
          </div>
        </div>
      </Section>

      <TopicsPanel initData={initData} />

      <List>
        <Section header="Профиль">
          <Cell subtitle="Telegram ID">{user.telegram_id}</Cell>
          <Cell subtitle="Username">
            {user.username ? `@${user.username}` : "—"}
          </Cell>
        </Section>
      </List>
    </div>
  );
}
