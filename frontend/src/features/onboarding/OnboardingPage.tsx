import { ArrowDown, Bell, PencilLine, Search } from "lucide-react";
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
      <Card>
        <CardHeader>
          <CardTitle>{copy.promoHeader}</CardTitle>
          <CardDescription>{copy.onboardingTagline}</CardDescription>
        </CardHeader>
        <CardContent>
          <ol className="flex flex-col gap-0" aria-label={copy.promoHeader}>
            {steps.map(({ icon: Icon, title, hint }, index) => (
              <li key={title} className="flex flex-col">
                <Item
                  variant="outline"
                  className="border-border bg-background py-3.5 shadow-sm ring-1 ring-foreground/8"
                >
                  <ItemMedia
                    variant="icon"
                    className="size-11 rounded-xl bg-primary/15 text-primary [&_svg]:size-5"
                  >
                    <Icon aria-hidden />
                  </ItemMedia>
                  <ItemContent>
                    <ItemTitle className="text-base leading-snug">
                      <span className="mr-1.5 tabular-nums text-muted-foreground">
                        {index + 1}.
                      </span>
                      {title}
                    </ItemTitle>
                    <ItemDescription className="text-foreground/80">{hint}</ItemDescription>
                  </ItemContent>
                </Item>
                {index < steps.length - 1 ? (
                  <div className="flex justify-center py-2" aria-hidden>
                    <ArrowDown className="size-5 text-primary" strokeWidth={2.25} />
                  </div>
                ) : null}
              </li>
            ))}
          </ol>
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