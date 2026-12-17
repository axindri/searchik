import { useNavigate } from "react-router-dom";
import { ProfileSheet } from "@/features/layout/ProfileSheet";
import { Separator } from "@/shared/ui/separator";
import { copy } from "@/shared/config/copy";
import type { UserProfile } from "@/shared/model/types";

type Props = {
  user: UserProfile;
  initData: string;
  onUserUpdate: (user: UserProfile) => void;
  showAdminLink?: boolean;
};

export function AppHeader({ user, initData, onUserUpdate, showAdminLink }: Props) {
  const navigate = useNavigate();

  return (
    <header className="sticky top-0 z-30 bg-background">
      <div className="mx-auto flex max-w-lg items-center justify-between gap-3 px-4 pb-2 pt-[max(0.5rem,env(safe-area-inset-top))] [--card-spacing:--spacing(4)]">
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
        <ProfileSheet
          user={user}
          initData={initData}
          onUserUpdate={onUserUpdate}
          showAdminLink={showAdminLink}
        />
      </div>
      <Separator />
    </header>
  );
}