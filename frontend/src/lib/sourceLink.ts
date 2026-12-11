export function sourceLinkLabel(label: string | null, url: string): string {
  const cleaned = (label || "").trim();
  if (cleaned && cleaned.toLowerCase() !== "источник" && cleaned.toLowerCase() !== "source") {
    return cleaned;
  }
  try {
    const host = new URL(url).hostname.replace(/^www\./, "");
    return host || url;
  } catch {
    return url;
  }
}
