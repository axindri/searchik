import { useLocation, useNavigate } from "react-router-dom";
import { ChevronLeft, Shield } from "lucide-react";
import { ProfileSheet } from "@/features/layout/ProfileSheet";
import { Separator } from "@/shared/ui/separator";
import { Button } from "@/shared/ui/button";
import { copy } from "@/shared/config/copy";
import type { UserProfile } from "@/shared/model/types";
import { iconMonoClass } from "@/shared/ui/app-icon";

type Props = {
  user: UserProfile;
  initData: string;
  onUserUpdate: (user: UserProfile) => void;
  showAdminButton?: boolean;
};

export function AppHeader({ user, initData, onUserUpdate, showAdminButton }: Props) {
  const navigate = useNavigate();
  const location = useLocation();
  const onAdminPage = location.pathname.startsWith("/admin");

  return (
    <header className="sticky top-0 z-30 bg-background">
      <div className="mx-auto flex max-w-lg items-center justify-between gap-3 px-4 pb-2 pt-[max(0.5rem,env(safe-area-inset-top))] [--card-spacing:--spacing(4)]">
        {onAdminPage ? (
          <div className="flex min-w-0 flex-1 items-center gap-2">
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="size-10 shrink-0"
              aria-label={copy.back}
              onClick={() => navigate("/topics")}
            >
              <ChevronLeft className={iconMonoClass} aria-hidden />
            </Button>
            <div className="min-w-0">
              <p className="truncate text-base font-medium leading-snug">{copy.adminTitle}</p>
              <p className="truncate text-xs text-muted-foreground">{copy.adminSubtitle}</p>
            </div>
          </div>
        ) : (
          <button
            type="button"
            className="ms-(--card-spacing) rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            onClick={() => navigate("/")}
            aria-label={copy.appName}
          >
            <img
              src="/logo-title.webp"
              alt=""
              className="h-10 w-auto max-w-[min(220px,52vw)] object-contain object-left"
              width={220}
              height={40}
              draggable={false}
            />
          </button>
        )}

        <div className="flex shrink-0 items-center gap-1">
          {showAdminButton && !onAdminPage ? (
            <Button
              type="button"
              variant="secondary"
              size="icon"
              className="size-10"
              aria-label={copy.adminHeaderButton}
              onClick={() => navigate("/admin")}
            >
              <Shield className={iconMonoClass} aria-hidden />
            </Button>
          ) : null}
          <ProfileSheet user={user} initData={initData} onUserUpdate={onUserUpdate} />
        </div>
      </div>
      <Separator />
    </header>
  );
}