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

export type HealthResponse = {
  status: string;
};
