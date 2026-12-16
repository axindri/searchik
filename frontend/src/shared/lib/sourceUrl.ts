const PLACEHOLDER_HOSTS = new Set([
  "example.com",
  "example.org",
  "example.net",
  "localhost",
  "127.0.0.1",
  "test",
  "placeholder.com",
]);

/** Keep in sync with backend `topics/source_urls.py`. */
export function sanitizeSourceUrl(raw: string | null | undefined): string | null {
  if (!raw?.trim()) {
    return null;
  }
  let url = raw.trim().replace(/\*\*/g, "").replace(/\*/g, "");
  url = url.replace(/[.,);>]+$/, "");
  if (!/^https?:\/\//i.test(url)) {
    return null;
  }
  try {
    const host = new URL(url).hostname.toLowerCase().replace(/^www\./, "").split(":")[0];
    if (!host || !host.includes(".")) {
      return null;
    }
    if (PLACEHOLDER_HOSTS.has(host)) {
      return null;
    }
    return url;
  } catch {
    return null;
  }
}