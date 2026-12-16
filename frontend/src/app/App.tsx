import { Navigate, Route, Routes } from "react-router-dom";
import { OnboardingPage } from "@/features/onboarding/OnboardingPage";
import { AppHeader } from "@/features/layout/AppHeader";
import { useSession } from "@/features/session/useSession";
import { FeedbackPage } from "@/features/feedback/FeedbackPage";
import { FeedbackProvider } from "@/features/feedback/feedback-context";
import { TopicsPage } from "@/features/topics/TopicsPage";
import { TELEGRAM_BOT_URL } from "@/shared/config/constants";
import { copy } from "@/shared/config/copy";
import { PageLayout } from "@/shared/ui/page-layout";
import { Avatar, AvatarFallback, AvatarImage } from "@/shared/ui/avatar";
import { Button } from "@/shared/ui/button";
import { Spinner } from "@/shared/ui/spinner";

export function App() {
  const { status, user, setUser, initData } = useSession();

  if (status === "loading") {
    return (
      <PageLayout className="min-h-[70vh] items-center justify-center gap-3 py-12">
        <Spinner className="size-8" />
        <p className="text-sm text-muted-foreground">{copy.signingIn}</p>
      </PageLayout>
    );
  }

  if (status === "error" || !user) {
    return (
      <PageLayout className="min-h-[70vh] items-center justify-center py-8">
        <div className="flex w-full flex-col items-center gap-6 text-center">
          <Avatar className="size-28 shadow-md ring-2 ring-border">
            <AvatarImage src="/app-icon_2.png" alt={copy.appName} />
            <AvatarFallback className="text-lg">{copy.appName.slice(0, 1)}</AvatarFallback>
          </Avatar>
          <p className="max-w-sm text-base leading-relaxed text-muted-foreground">
            {copy.openInTelegramPitch}
          </p>
          <Button size="lg" className="w-full max-w-sm" asChild>
            <a href={TELEGRAM_BOT_URL} target="_blank" rel="noopener noreferrer">
              {copy.openInTelegram}
            </a>
          </Button>
        </div>
      </PageLayout>
    );
  }

  return (
    <FeedbackProvider initData={initData}>
      <div className="min-h-screen bg-background">
        <AppHeader user={user} initData={initData} onUserUpdate={setUser} />
        <main>
          <Routes>
            <Route path="/" element={<OnboardingPage />} />
            <Route
              path="/topics"
              element={
                <TopicsPage
                  initData={initData}
                  isAdmin={Boolean(user.is_admin)}
                  isDebugUser={user.username?.toLowerCase() === "debug_user"}
                />
              }
            />
            <Route path="/feedback" element={<FeedbackPage initData={initData} />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </main>
      </div>
    </FeedbackProvider>
  );
}