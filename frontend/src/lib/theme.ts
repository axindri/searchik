export type Appearance = "light" | "dark";

export function resolveAppearance(): Appearance {
  const webApp = window.Telegram?.WebApp;
  if (webApp?.colorScheme === "light" || webApp?.colorScheme === "dark") {
    return webApp.colorScheme;
  }

  if (
    typeof window !== "undefined" &&
    window.matchMedia?.("(prefers-color-scheme: dark)").matches
  ) {
    return "dark";
  }

  return "light";
}

export function applyDocumentAppearance(appearance: Appearance): void {
  const root = document.documentElement;
  root.dataset.appearance = appearance;
  root.style.colorScheme = appearance;
  document.body.style.colorScheme = appearance;

  const params = window.Telegram?.WebApp?.themeParams;
  if (!params) {
    return;
  }

  // Keep Telegram CSS variables in sync so cards/fields match the client theme.
  const map: Record<string, string | undefined> = {
    "--tg-theme-bg-color": params.bg_color,
    "--tg-theme-secondary-bg-color": params.secondary_bg_color,
    "--tg-theme-section-bg-color":
      params.section_bg_color ?? params.secondary_bg_color ?? params.bg_color,
    "--tg-theme-text-color": params.text_color,
    "--tg-theme-hint-color": params.hint_color,
    "--tg-theme-link-color": params.link_color,
    "--tg-theme-button-color": params.button_color,
    "--tg-theme-button-text-color": params.button_text_color,
  };

  for (const [key, value] of Object.entries(map)) {
    if (value) {
      root.style.setProperty(key, value);
    }
  }
}
