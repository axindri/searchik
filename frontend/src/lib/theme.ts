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
}
