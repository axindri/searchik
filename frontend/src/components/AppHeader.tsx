import { Avatar } from "@telegram-apps/telegram-ui";
import { useNavigate } from "react-router-dom";
import { copy } from "../copy";
import { accountLabel, avatarAcronym } from "../lib/userDisplay";
import type { UserProfile } from "../types";

type Props = {
  user: UserProfile;
};

export function AppHeader({ user }: Props) {
  const navigate = useNavigate();

  return (
    <header className="app-header">
      <button
        type="button"
        className="app-header-brand"
        onClick={() => navigate("/")}
        aria-label={copy.appName}
      >
        <img
          className="app-header-title"
          src="/logo-title.webp"
          alt={copy.appName}
          width={168}
          height={67}
          draggable={false}
        />
      </button>
      <div className="app-header-account">
        <span className="app-header-subtitle">{accountLabel(user)}</span>
        <Avatar
          className="app-header-avatar"
          size={40}
          src={user.photo_url ?? undefined}
          acronym={avatarAcronym(user)}
        />
      </div>
    </header>
  );
}
