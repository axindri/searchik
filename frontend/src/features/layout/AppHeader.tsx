import { useNavigate } from "react-router-dom";
import { ProfileSheet } from "@/features/layout/ProfileSheet";
import { Separator } from "@/shared/ui/separator";
import { copy } from "@/shared/config/copy";
import type { UserProfile } from "@/shared/model/types";

type Props = {
  user: UserProfile;
};

export function AppHeader({ user }: Props) {
  const navigate = useNavigate();

  return (
    <header className="sticky top-0 z-30 bg-background">
      <div className="mx-auto flex max-w-lg items-center justify-between gap-3 px-4 pb-3 pt-[max(0.75rem,env(safe-area-inset-top))]">
        <button
          type="button"
          className="rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          onClick={() => navigate("/")}
          aria-label={copy.appName}
        >
          <img
            src="/logo-title.webp"
            alt=""
            className="h-9 w-auto max-w-[min(200px,50vw)] object-contain object-left"
            width={200}
            height={36}
            draggable={false}
          />
        </button>
        <ProfileSheet user={user} />
      </div>
      <Separator />
    </header>
  );
}