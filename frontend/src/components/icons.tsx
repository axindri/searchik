import type { CSSProperties, ReactNode } from "react";
import { Icon28AddCircle } from "@telegram-apps/telegram-ui/dist/icons/28/add_circle";
import { Icon28Archive } from "@telegram-apps/telegram-ui/dist/icons/28/archive";
import { Icon28Chat } from "@telegram-apps/telegram-ui/dist/icons/28/chat";
import { Icon28Edit } from "@telegram-apps/telegram-ui/dist/icons/28/edit";
import { Icon28Stats } from "@telegram-apps/telegram-ui/dist/icons/28/stats";
import { Icon24Notifications } from "@telegram-apps/telegram-ui/dist/icons/24/notifications";
import { Icon24Chat } from "@telegram-apps/telegram-ui/dist/icons/24/chat";

/** SF Symbol–like trash.fill (TGUI has no delete icon). */
function Icon28Trash() {
  return (
    <svg
      width="28"
      height="28"
      viewBox="0 0 28 28"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden
    >
      <path
        fill="currentColor"
        d="M10.4 4.75c.28-.9 1.12-1.5 2.07-1.5h3.06c.95 0 1.79.6 2.07 1.5l.3.95h3.6a1.1 1.1 0 1 1 0 2.2H6.5a1.1 1.1 0 0 1 0-2.2h3.6l.3-.95Zm1.08 1.15.14-.45c.05-.15.19-.25.34-.25h3.06c.15 0 .29.1.34.25l.14.45h-4.02ZM8.35 10.2c0-.6.5-1.1 1.1-1.1h9.1c.6 0 1.1.5 1.1 1.1v10.05c0 1.66-1.34 3-3 3h-5.3c-1.66 0-3-1.34-3-3V10.2Zm2.3 1.3v8.55c0 .28.22.5.5.5h.9a.5.5 0 0 0 .5-.5V11.5a.5.5 0 0 0-.5-.5h-.9a.5.5 0 0 0-.5.5Zm3.3-.5a.5.5 0 0 0-.5.5v8.55c0 .28.22.5.5.5h.9a.5.5 0 0 0 .5-.5V11.5a.5.5 0 0 0-.5-.5h-.9Zm2.8.5v8.55c0 .28.22.5.5.5h.9a.5.5 0 0 0 .5-.5V11.5a.5.5 0 0 0-.5-.5h-.9a.5.5 0 0 0-.5.5Z"
      />
    </svg>
  );
}

/** Telegram Settings palette */
export const tgIconColors = {
  blue: "#007AFF",
  green: "#34C759",
  orange: "#FF9500",
  red: "#FF3B30",
  purple: "#AF52DE",
  teal: "#5AC8FA",
  indigo: "#5856D6",
  gray: "#8E8E93",
} as const;

type ColorIconProps = {
  color: string;
  className?: string;
  children: ReactNode;
};

/** Colored squircle + white TGUI glyph — like Telegram Settings. */
export function ColorIcon({ color, className, children }: ColorIconProps) {
  const style = { backgroundColor: color } as CSSProperties;
  return (
    <span
      className={["tg-color-icon", className].filter(Boolean).join(" ")}
      style={style}
    >
      <span className="tg-color-icon-glyph">{children}</span>
    </span>
  );
}

export function IconEditColor({ className }: { className?: string }) {
  return (
    <ColorIcon color={tgIconColors.blue} className={className}>
      <Icon28Edit />
    </ColorIcon>
  );
}

export function IconSearchColor({ className }: { className?: string }) {
  return (
    <ColorIcon color={tgIconColors.indigo} className={className}>
      <Icon28Stats />
    </ColorIcon>
  );
}

export function IconChatColor({ className }: { className?: string }) {
  return (
    <ColorIcon color={tgIconColors.green} className={className}>
      <Icon28Chat />
    </ColorIcon>
  );
}

export function IconBellColor({ className }: { className?: string }) {
  return (
    <ColorIcon color={tgIconColors.orange} className={className}>
      <Icon24Notifications />
    </ColorIcon>
  );
}

export function IconRefreshColor({ className }: { className?: string }) {
  return (
    <ColorIcon color={tgIconColors.teal} className={className}>
      <Icon28Stats />
    </ColorIcon>
  );
}

export function IconSendColor({ className }: { className?: string }) {
  return (
    <ColorIcon color={tgIconColors.blue} className={className}>
      <Icon24Chat />
    </ColorIcon>
  );
}

export function IconTrashColor({ className }: { className?: string }) {
  return (
    <ColorIcon color={tgIconColors.red} className={className}>
      <Icon28Trash />
    </ColorIcon>
  );
}

export function IconAddColor({ className }: { className?: string }) {
  return (
    <ColorIcon color={tgIconColors.green} className={className}>
      <Icon28AddCircle />
    </ColorIcon>
  );
}

export function IconChatFilled({ className }: { className?: string }) {
  return <Icon28Chat className={className} />;
}

export function IconAddFilled({ className }: { className?: string }) {
  return <Icon28AddCircle className={className} />;
}

export function IconTopicsEmpty({ className }: { className?: string }) {
  return (
    <span className={["empty-icon", className].filter(Boolean).join(" ")}>
      <Icon28Archive />
    </span>
  );
}
