import { useEffect, useState } from "react";
import { ChevronDown, MessageCircle, Monitor, Moon, Sun } from "lucide-react";
import { useFeedback } from "@/features/feedback/feedback-context";
import { useTheme } from "next-themes";
import { Avatar, AvatarFallback, AvatarImage } from "@/shared/ui/avatar";
import { Button } from "@/shared/ui/button";
import { Field, FieldLabel } from "@/shared/ui/field";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/shared/ui/sheet";
import { Skeleton } from "@/shared/ui/skeleton";
import { ToggleGroup, ToggleGroupItem } from "@/shared/ui/toggle-group";
import { copy } from "@/shared/config/copy";
import { APP_VERSION } from "@/shared/config/version";
import { avatarAcronym, displayName, profileSubtitle } from "@/shared/lib/userDisplay";
import type { UserProfile } from "@/shared/model/types";
import { iconMonoClass } from "@/shared/ui/app-icon";

type Props = {
  user: UserProfile;
};

function ProfileThemeSwitch() {
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return <Skeleton className="h-9 w-full rounded-lg" />;
  }

  const value = theme ?? "system";

  return (
    <ToggleGroup
      type="single"
      variant="outline"
      size="sm"
      spacing={0}
      className="w-full"
      value={value}
      onValueChange={(next) => {
        if (next) {
          setTheme(next);
        }
      }}
    >
      <ToggleGroupItem
        value="light"
        className="flex-1 text-sm font-normal"
        aria-label={copy.profileThemeLight}
      >
        <Sun data-icon="inline-start" className={iconMonoClass} />
        {copy.profileThemeLight}
      </ToggleGroupItem>
      <ToggleGroupItem
        value="dark"
        className="flex-1 text-sm font-normal"
        aria-label={copy.profileThemeDark}
      >
        <Moon data-icon="inline-start" className={iconMonoClass} />
        {copy.profileThemeDark}
      </ToggleGroupItem>
      <ToggleGroupItem
        value="system"
        className="flex-1 text-sm font-normal"
        aria-label={copy.profileThemeSystem}
      >
        <Monitor data-icon="inline-start" className={iconMonoClass} />
        {copy.profileThemeSystem}
      </ToggleGroupItem>
    </ToggleGroup>
  );
}

export function ProfileSheet({ user }: Props) {
  const subtitle = profileSubtitle(user);
  const { openFeedback } = useFeedback();

  return (
    <Sheet>
      <SheetTrigger asChild>
        <Button variant="ghost" className="h-auto gap-1 px-1.5 py-1">
          <Avatar className="size-10">
            {user.photo_url ? <AvatarImage src={user.photo_url} alt="" /> : null}
            <AvatarFallback>{avatarAcronym(user)}</AvatarFallback>
          </Avatar>
          <ChevronDown data-icon="inline-end" className={iconMonoClass} />
          <span className="sr-only">{copy.profileOpen}</span>
        </Button>
      </SheetTrigger>
      <SheetContent side="bottom" className="max-h-[85vh] overflow-y-auto rounded-t-xl">
        <SheetHeader className="items-center text-center">
          <Avatar className="size-16">
            {user.photo_url ? <AvatarImage src={user.photo_url} alt="" /> : null}
            <AvatarFallback className="text-lg">{avatarAcronym(user)}</AvatarFallback>
          </Avatar>
          <SheetTitle>{displayName(user)}</SheetTitle>
          {subtitle ? <SheetDescription>{subtitle}</SheetDescription> : null}
        </SheetHeader>

        <div className="flex flex-col gap-4 px-4 pb-2 pt-4">
          <Field>
            <FieldLabel>{copy.profileAppearance}</FieldLabel>
            <ProfileThemeSwitch />
          </Field>
          <Button
            type="button"
            variant="secondary"
            size="lg"
            className="h-auto w-full justify-start px-5 py-4 text-left whitespace-normal"
            onClick={() => openFeedback()}
          >
            <span className="flex w-full min-w-0 flex-col items-start gap-1.5">
              <span className="flex items-center gap-2.5 text-sm font-medium">
                <span
                  className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-chart-2/20 text-chart-2 ring-1 ring-chart-2/30 dark:bg-chart-2/25"
                  aria-hidden
                >
                  <MessageCircle className="size-5" />
                </span>
                {copy.feedbackProfileCta}
              </span>
              <span className="pl-[2.875rem] text-xs leading-normal font-normal text-muted-foreground">
                {copy.feedbackProfileHint}
              </span>
            </span>
          </Button>
        </div>

        <p className="pb-6 pt-2 text-center text-sm text-muted-foreground">
          {copy.profileAppVersion} {APP_VERSION}
        </p>
      </SheetContent>
    </Sheet>
  );
}