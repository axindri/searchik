export const settings = {
  apiBaseUrl: (import.meta.env.VITE_API_BASE_URL as string | undefined) ?? "",
} as const;

export function apiUrl(path: string): string {
  const base = settings.apiBaseUrl.replace(/\/$/, "");
  return `${base}${path}`;
}
