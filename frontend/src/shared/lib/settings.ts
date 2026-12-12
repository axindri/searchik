export const settings = {
  apiBaseUrl: (import.meta.env.VITE_API_BASE_URL as string | undefined) ?? "",
  botUsername:
    (import.meta.env.VITE_BOT_USERNAME as string | undefined)?.trim() ||
    "searc4ik_bot",
} as const;

export function apiUrl(path: string): string {
  const base = settings.apiBaseUrl.replace(/\/$/, "");
  return `${base}${path}`;
}
