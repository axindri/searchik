import type { ComponentPropsWithoutRef } from "react";
import type { LucideIcon } from "lucide-react";
import { cn } from "@/shared/lib/utils";

export type AppIconTone =
  | "news"
  | "settings"
  | "notify"
  | "send"
  | "refresh"
  | "danger"
  | "feedback"
  | "help"
  | "search"
  | "edit"
  | "inbox";

const TONE_CLASS: Record<AppIconTone, string> = {
  news: "text-chart-1",
  settings: "text-chart-3",
  notify: "text-chart-2",
  send: "text-chart-4",
  refresh: "text-chart-1",
  danger: "text-destructive",
  feedback: "text-chart-4",
  help: "text-chart-3",
  search: "text-chart-1",
  edit: "text-chart-2",
  inbox: "text-chart-5",
};

const TONE_MEDIA_BG: Record<AppIconTone, string> = {
  news: "bg-chart-1/15",
  settings: "bg-chart-3/15",
  notify: "bg-chart-2/15",
  send: "bg-chart-4/15",
  refresh: "bg-chart-1/15",
  danger: "bg-destructive/12",
  feedback: "bg-chart-4/15",
  help: "bg-chart-3/15",
  search: "bg-chart-1/15",
  edit: "bg-chart-2/15",
  inbox: "bg-chart-5/15",
};

/** Muted stroke for nav, interval units, theme mode — not accent colors. */
export const iconMonoClass = "text-muted-foreground";

export function iconToneClass(tone: AppIconTone): string {
  return TONE_CLASS[tone];
}

export function iconToneMediaBg(tone: AppIconTone): string {
  return TONE_MEDIA_BG[tone];
}

type AppIconProps = {
  icon: LucideIcon;
  tone: AppIconTone;
  className?: string;
} & Omit<ComponentPropsWithoutRef<LucideIcon>, "className">;

export function AppIcon({ icon: Icon, tone, className, ...props }: AppIconProps) {
  return (
    <Icon
      className={cn("shrink-0", TONE_CLASS[tone], className)}
      aria-hidden={props["aria-hidden"] ?? true}
      {...props}
    />
  );
}