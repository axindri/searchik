import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";

type Props = {
  icon: LucideIcon;
  children: ReactNode;
};

/** Shared accordion trigger label (icon + title) for topic screens. */
export function AccordionSectionLabel({ icon: Icon, children }: Props) {
  return (
    <span className="flex items-center gap-2 text-base leading-snug font-medium">
      <Icon className="size-4 shrink-0 text-muted-foreground" aria-hidden />
      {children}
    </span>
  );
}