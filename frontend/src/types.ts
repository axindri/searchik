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

export type TopicIntervalHours = 1 | 2 | 24;

export type Topic = {
  id: number;
  prompt: string;
  interval_hours: TopicIntervalHours | number;
  is_active: boolean;
  last_run_at: string | null;
  next_run_at: string | null;
  last_snapshot: string | null;
  created_at?: string | null;
  updated_at?: string | null;
};

export type TopicRun = {
  id: number;
  topic_id: number;
  started_at: string;
  finished_at: string | null;
  status: string;
  raw_output: string | null;
  delta_summary: string | null;
  error: string | null;
};

export type TopicCreatePayload = {
  prompt: string;
  interval_hours: TopicIntervalHours;
};

export type TopicUpdatePayload = {
  prompt?: string;
  interval_hours?: TopicIntervalHours;
  is_active?: boolean;
};
