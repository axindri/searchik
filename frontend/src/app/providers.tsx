import type { ReactNode } from "react";
import { ThemeProvider } from "next-themes";
import { Toaster } from "@/shared/ui/sonner";

type Props = {
  children: ReactNode;
};

export function AppProviders({ children }: Props) {
  return (
    <ThemeProvider attribute="class" defaultTheme="system" enableSystem disableTransitionOnChange>
      {children}
      <Toaster position="bottom-center" closeButton />
    </ThemeProvider>
  );
}