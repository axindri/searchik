import { Button, Placeholder, Spinner, Text } from "@telegram-apps/telegram-ui";
import { Navigate, Route, Routes } from "react-router-dom";
import { AppHeader } from "./components/AppHeader";
import { TELEGRAM_BOT_URL } from "./constants";
import { copy } from "./copy";
import { PromoPage } from "./features/promo/PromoPage";
import { TopicsPanel } from "./features/themes/TopicsPanel";
import { useSession } from "./hooks/useSession";

export function App() {
  const { status, user, initData } = useSession();

  if (status === "loading") {
    return (
      <div className="app app-loading">
        <Spinner size="l" />
        <Text>{copy.signingIn}</Text>
      </div>
    );
  }

  if (status === "error" || !user) {
    return (
      <div className="app">
        <Placeholder header={copy.openInTelegram}>
          <Button
            Component="a"
            href={TELEGRAM_BOT_URL}
            target="_blank"
            rel="noopener noreferrer"
            size="l"
          >
            {copy.openBot}
          </Button>
        </Placeholder>
      </div>
    );
  }

  return (
    <div className="app">
      <AppHeader user={user} />
      <Routes>
        <Route path="/" element={<PromoPage />} />
        <Route path="/themes" element={<TopicsPanel initData={initData} />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </div>
  );
}
