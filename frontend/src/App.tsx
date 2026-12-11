import { useEffect, useState } from "react";
import {
  Avatar,
  Cell,
  List,
  Placeholder,
  Section,
  Spinner,
  Text,
  Title,
} from "@telegram-apps/telegram-ui";
import { loginWithTelegram, type UserProfile } from "./api";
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

  useEffect(() => {
    let cancelled = false;

    async function bootstrap() {
      try {
        const webApp = initTelegram();
        if (!webApp) {
          throw new Error(
            "Откройте приложение внутри Telegram. Вне клиента нет initData.",
          );
        }

        if (!webApp.initData) {
          throw new Error("Telegram не передал initData.");
        }

        const profile = await loginWithTelegram(webApp.initData);
        if (cancelled) {
          return;
        }
        setUser(profile);
        setStatus("ready");
      } catch (err) {
        if (cancelled) {
          return;
        }
        setError(err instanceof Error ? err.message : "Unknown error");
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
        <Text>Вход через Telegram…</Text>
      </div>
    );
  }

  if (status === "error" || !user) {
    return (
      <div className="app">
        <Placeholder
          header="Не удалось войти"
          description={error ?? "Попробуйте открыть Mini App из бота."}
        />
      </div>
    );
  }

  return (
    <div className="app">
      <Section>
        <div className="profile-card">
          <Avatar
            className="avatar"
            size={96}
            src={user.photo_url ?? undefined}
            acronym={displayName(user).slice(0, 2).toUpperCase()}
          />
          <Title level="2" weight="2" style={{ textAlign: "center" }}>
            {displayName(user)}
          </Title>
          <Text style={{ textAlign: "center", opacity: 0.7 }}>
            Ваши данные из Telegram
          </Text>
        </div>
      </Section>

      <List>
        <Section header="Профиль">
          <Cell subtitle="Telegram ID">{user.telegram_id}</Cell>
          <Cell subtitle="Username">
            {user.username ? `@${user.username}` : "—"}
          </Cell>
          <Cell subtitle="Имя">{user.first_name || "—"}</Cell>
          <Cell subtitle="Фамилия">{user.last_name || "—"}</Cell>
          <Cell subtitle="Язык">{user.language_code || "—"}</Cell>
          <Cell subtitle="Premium">{user.is_premium ? "Да" : "Нет"}</Cell>
        </Section>
      </List>
    </div>
  );
}
