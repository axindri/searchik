export function getTelegramWebApp(): TelegramWebApp | null {
  return window.Telegram?.WebApp ?? null;
}

export function initTelegram(): TelegramWebApp | null {
  const webApp = getTelegramWebApp();
  if (!webApp) {
    return null;
  }
  webApp.ready();
  webApp.expand();
  webApp.setHeaderColor?.("secondary_bg_color");
  webApp.setBackgroundColor?.("secondary_bg_color");
  return webApp;
}
