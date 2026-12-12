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
      spacing={0}
      className="w-full"
      value={value}
      onValueChange={(next) => {
        if (next) {
          setTheme(next);
        }
      }}
    >
      <ToggleGroupItem value="light" className="flex-1" aria-label={copy.profileThemeLight}>
        <Sun data-icon="inline-start" />
        {copy.profileThemeLight}
      </ToggleGroupItem>
      <ToggleGroupItem value="dark" className="flex-1" aria-label={copy.profileThemeDark}>
        <Moon data-icon="inline-start" />
        {copy.profileThemeDark}
      </ToggleGroupItem>
      <ToggleGroupItem value="system" className="flex-1" aria-label={copy.profileThemeSystem}>
        <Monitor data-icon="inline-start" />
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
        <Button variant="ghost" className="h-auto gap-1.5 px-2 py-1.5">
          <Avatar className="size-9">
            {user.photo_url ? <AvatarImage src={user.photo_url} alt="" /> : null}
            <AvatarFallback>{avatarAcronym(user)}</AvatarFallback>
          </Avatar>
          <ChevronDown data-icon="inline-end" />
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

        <div className="flex flex-col gap-3 px-4 pb-2 pt-4">
          <Button
            variant="secondary"
            className="h-auto min-h-[3.25rem] w-full flex-col items-start gap-1 px-4 py-3 text-left"
            onClick={() => openFeedback()}
          >
            <span className="flex w-full items-center gap-2 text-sm font-medium">
              <MessageCircle data-icon="inline-start" />
              {copy.feedbackProfileCta}
            </span>
            <span className="w-full text-xs font-normal text-muted-foreground">
              {copy.feedbackProfileHint}
            </span>
          </Button>
          <Field>
            <FieldLabel>{copy.profileAppearance}</FieldLabel>
            <ProfileThemeSwitch />
          </Field>
        </div>

        <p className="pb-6 pt-2 text-center text-sm text-muted-foreground">
          {copy.profileAppVersion} {APP_VERSION}
        </p>
      </SheetContent>
    </Sheet>
  );
}