import { Navigate, Route, Routes } from "react-router-dom";
import { OnboardingPage } from "@/features/onboarding/OnboardingPage";
import { AppHeader } from "@/features/layout/AppHeader";
import { useSession } from "@/features/session/useSession";
import { TopicsPage } from "@/features/topics/TopicsPage";
import { TELEGRAM_BOT_URL } from "@/shared/config/constants";
import { copy } from "@/shared/config/copy";
import { PageLayout } from "@/shared/ui/page-layout";
import { Button } from "@/shared/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/shared/ui/card";
import { Spinner } from "@/shared/ui/spinner";

export function App() {
  const { status, user, initData } = useSession();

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
      <PageLayout className="min-h-[70vh] justify-center py-8">
        <Card>
          <CardHeader>
            <CardTitle>{copy.openInTelegram}</CardTitle>
            <CardDescription>{copy.onboardingTagline}</CardDescription>
          </CardHeader>
          <CardContent />
          <CardFooter>
            <Button size="lg" className="w-full" asChild>
              <a href={TELEGRAM_BOT_URL} target="_blank" rel="noopener noreferrer">
                {copy.openBot}
              </a>
            </Button>
          </CardFooter>
        </Card>
      </PageLayout>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <AppHeader user={user} />
      <main>
        <Routes>
          <Route path="/" element={<OnboardingPage />} />
          <Route path="/topics" element={<TopicsPage initData={initData} />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
    </div>
  );
}