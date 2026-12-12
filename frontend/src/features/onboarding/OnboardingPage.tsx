import { Bell, PencilLine, Search } from "lucide-react";
import { useNavigate } from "react-router-dom";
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
import {
  Item,
  ItemContent,
  ItemDescription,
  ItemGroup,
  ItemMedia,
  ItemTitle,
} from "@/shared/ui/item";
import { copy } from "@/shared/config/copy";

const steps = [
  { icon: PencilLine, title: copy.promoStepTopic, hint: copy.promoStepTopicHint },
  { icon: Search, title: copy.promoStepSearch, hint: copy.promoStepSearchHint },
  { icon: Bell, title: copy.promoStepNotify, hint: copy.promoStepNotifyHint },
] as const;

export function OnboardingPage() {
  const navigate = useNavigate();

  return (
    <PageLayout className="gap-6 py-6">
      <div className="flex flex-col gap-2 text-center">
        <h1 className="font-heading text-2xl font-semibold tracking-tight">{copy.appName}</h1>
        <p className="text-sm text-muted-foreground">{copy.onboardingTagline}</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>{copy.promoHeader}</CardTitle>
          <CardDescription>{copy.onboardingTagline}</CardDescription>
        </CardHeader>
        <CardContent>
          <ItemGroup>
            {steps.map(({ icon: Icon, title, hint }) => (
              <Item key={title} variant="muted" size="sm">
                <ItemMedia variant="icon">
                  <Icon aria-hidden />
                </ItemMedia>
                <ItemContent>
                  <ItemTitle>{title}</ItemTitle>
                  <ItemDescription>{hint}</ItemDescription>
                </ItemContent>
              </Item>
            ))}
          </ItemGroup>
        </CardContent>
        <CardFooter>
          <Button size="lg" className="w-full" onClick={() => navigate("/topics?tab=create")}>
            {copy.promoCta}
          </Button>
        </CardFooter>
      </Card>
    </PageLayout>
  );
}