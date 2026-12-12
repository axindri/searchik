import type { ReactNode } from "react";
import { cn } from "@/shared/lib/utils";

type Props = {
  children: ReactNode;
  className?: string;
};

export function PageLayout({ children, className }: Props) {
  return (
    <div
      className={cn(
        "mx-auto flex w-full max-w-lg flex-col gap-4 px-4 py-4 pb-[max(1rem,env(safe-area-inset-bottom))]",
        className,
      )}
    >
      {children}
    </div>
  );
}