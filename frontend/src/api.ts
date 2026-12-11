export type UserProfile = {
  telegram_id: number;
  username: string | null;
  first_name: string | null;
  last_name: string | null;
  language_code: string | null;
  photo_url: string | null;
  is_premium: boolean;
  raw_user: Record<string, unknown>;
  created_at?: string | null;
  updated_at?: string | null;
};

export async function loginWithTelegram(initData: string): Promise<UserProfile> {
  const response = await fetch("/api/auth/telegram", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ initData }),
  });

  if (!response.ok) {
    const detail = await response.text();
    throw new Error(detail || `Auth failed (${response.status})`);
  }

  return (await response.json()) as UserProfile;
}

export async function fetchMe(initData: string): Promise<UserProfile> {
  const response = await fetch("/api/me", {
    headers: { "X-Telegram-Init-Data": initData },
  });

  if (!response.ok) {
    throw new Error(`Failed to load profile (${response.status})`);
  }

  return (await response.json()) as UserProfile;
}
