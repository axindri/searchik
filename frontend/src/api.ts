import { API_PATHS, DEBUG_INIT_DATA, TELEGRAM_INIT_DATA_HEADER } from "./constants";
import { apiUrl } from "./settings";
import type { HealthResponse, UserProfile } from "./types";

async function readError(response: Response, fallback: string): Promise<string> {
  const detail = await response.text();
  return detail || fallback;
}

export async function fetchHealth(): Promise<HealthResponse> {
  const response = await fetch(apiUrl(API_PATHS.health));
  if (!response.ok) {
    throw new Error(await readError(response, `Health failed (${response.status})`));
  }
  return (await response.json()) as HealthResponse;
}

export async function loginWithTelegram(initData: string): Promise<UserProfile> {
  const response = await fetch(apiUrl(API_PATHS.authTelegram), {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ initData }),
  });

  if (!response.ok) {
    throw new Error(
      await readError(response, `Auth failed (${response.status})`),
    );
  }

  return (await response.json()) as UserProfile;
}

export async function loginLocalDebug(): Promise<UserProfile> {
  return loginWithTelegram(DEBUG_INIT_DATA);
}

export async function fetchMe(initData?: string): Promise<UserProfile> {
  const headers: Record<string, string> = {};
  if (initData) {
    headers[TELEGRAM_INIT_DATA_HEADER] = initData;
  }

  const response = await fetch(apiUrl(API_PATHS.me), { headers });
  if (!response.ok) {
    throw new Error(
      await readError(response, `Failed to load profile (${response.status})`),
    );
  }

  return (await response.json()) as UserProfile;
}
