import { Avatar } from "@telegram-apps/telegram-ui";
import { useNavigate } from "react-router-dom";
import { copy } from "../copy";
import { accountLabel, avatarAcronym } from "../lib/userDisplay";
import type { UserProfile } from "../types";
import { BrandMark } from "./BrandMark";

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
        <BrandMark size={40} className="brand-mark" />
        <img
          className="app-header-title"
          src="/logo-title.png"
          alt={copy.appName}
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
