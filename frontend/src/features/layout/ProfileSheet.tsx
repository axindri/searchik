import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ChevronDown, MessageCircle, Monitor, Moon, Shield, Sun } from "lucide-react";
import { ProfileQuietHours } from "@/features/layout/ProfileQuietHours";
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
import { APP_VERSION, formatAppReleaseTime } from "@/shared/config/version";
import { avatarAcronym, displayName, profileSubtitle } from "@/shared/lib/userDisplay";
import type { UserProfile } from "@/shared/model/types";
import { iconMonoClass } from "@/shared/ui/app-icon";

type Props = {
  user: UserProfile;
  initData: string;
  onUserUpdate: (user: UserProfile) => void;
  showAdminLink?: boolean;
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

export function ProfileSheet({ user, initData, onUserUpdate, showAdminLink }: Props) {
  const subtitle = profileSubtitle(user);
  const { openFeedback } = useFeedback();
  const releaseTime = formatAppReleaseTime();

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
          {user.is_admin ? (
            <p className="text-sm font-medium text-primary">{copy.profileRoleAdmin}</p>
          ) : null}
        </SheetHeader>

        <div className="flex flex-col gap-4 px-4 pb-2 pt-4">
          <Field>
            <FieldLabel>{copy.profileAppearance}</FieldLabel>
            <ProfileThemeSwitch />
          </Field>
          <ProfileQuietHours user={user} initData={initData} onUserUpdate={onUserUpdate} />
          {showAdminLink ? (
            <Button
              type="button"
              variant="outline"
              size="lg"
              className="h-auto w-full items-center justify-start gap-3 px-4 py-4 text-left whitespace-normal"
              asChild
            >
              <Link to="/admin">
                <Shield className="size-6 shrink-0 text-primary" aria-hidden />
                <span className="flex min-w-0 flex-1 flex-col items-start gap-1">
                  <span className="text-sm font-medium">{copy.profileAdmin}</span>
                  <span className="text-xs leading-normal font-normal text-muted-foreground">
                    {copy.profileAdminHint}
                  </span>
                </span>
              </Link>
            </Button>
          ) : null}
          <Button
            type="button"
            variant="outline"
            size="lg"
            className="h-auto w-full items-center justify-start gap-3 border-chart-2/35 bg-chart-2/15 px-4 py-4 text-left whitespace-normal ring-1 ring-chart-2/25 hover:bg-chart-2/22 dark:bg-chart-2/20 dark:hover:bg-chart-2/28"
            onClick={() => openFeedback()}
          >
            <MessageCircle
              className="size-6 shrink-0 text-chart-2"
              aria-hidden
            />
            <span className="flex min-w-0 flex-1 flex-col items-start gap-1">
              <span className="text-sm font-medium">{copy.feedbackProfileCta}</span>
              <span className="text-xs leading-normal font-normal text-muted-foreground">
                {copy.feedbackProfileHint}
              </span>
            </span>
          </Button>
        </div>

        <p className="pb-6 pt-2 text-center text-sm text-muted-foreground">
          {copy.profileAppVersion} {APP_VERSION}
          {releaseTime ? (
            <>
              <br />
              <span className="text-xs tabular-nums">
                {copy.profileAppReleased} {releaseTime}
              </span>
            </>
          ) : null}
        </p>
      </SheetContent>
    </Sheet>
  );
}