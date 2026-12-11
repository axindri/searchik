import { useEffect, useState } from "react";
import type { ReactNode } from "react";
import { AppRoot } from "@telegram-apps/telegram-ui";
import { getTelegramWebApp } from "../lib/telegram";
import { applyDocumentAppearance, resolveAppearance } from "../lib/theme";
import type { Appearance } from "../lib/theme";

type Props = {
  children: ReactNode;
};

export function ThemeAppRoot({ children }: Props) {
  const [appearance, setAppearance] = useState<Appearance>(() =>
    resolveAppearance(),
  );

  useEffect(() => {
    applyDocumentAppearance(appearance);
  }, [appearance]);

  useEffect(() => {
    const webApp = getTelegramWebApp();
    if (webApp) {
      const syncFromTelegram = () => {
        setAppearance(webApp.colorScheme);
        applyDocumentAppearance(webApp.colorScheme);
      };
      syncFromTelegram();
      webApp.onEvent("themeChanged", syncFromTelegram);
      return () => {
        webApp.offEvent("themeChanged", syncFromTelegram);
      };
    }

    const media = window.matchMedia("(prefers-color-scheme: dark)");
    const syncFromSystem = () => {
      setAppearance(media.matches ? "dark" : "light");
    };
    syncFromSystem();
    media.addEventListener("change", syncFromSystem);
    return () => media.removeEventListener("change", syncFromSystem);
  }, []);

  return (
    <AppRoot appearance={appearance} platform="ios" className="theme-root">
      {children}
    </AppRoot>
  );
}
