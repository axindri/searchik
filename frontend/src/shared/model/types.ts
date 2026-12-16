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
  is_new?: boolean;
  quiet_hours_enabled?: boolean;
  quiet_hours_start?: number;
  quiet_hours_end?: number;
  quiet_hours_mode?: "silent" | "skip";
};

export type HealthResponse = {
  status: string;
};

export type IntervalUnit = "hours" | "days";

export type Topic = {
  id: number;
  prompt: string;
  category_tag: string | null;
  interval_hours: number;
  is_active: boolean;
  with_conclusions: boolean;
  with_sources: boolean;
  with_emojis: boolean;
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
  interval_hours: number;
  category_tag?: string | null;
  with_conclusions?: boolean;
  with_sources?: boolean;
  with_emojis?: boolean;
  initial_snapshot?: string;
};

export type TopicPreviewPayload = {
  prompt: string;
  with_conclusions?: boolean;
  with_sources?: boolean;
  with_emojis?: boolean;
};

export type TopicPreviewResult = {
  snapshot: string;
  notified: boolean;
};

export type TopicNotifyPayload = {
  prompt: string;
  text: string;
};

export type FeedbackPreset = {
  key: string;
  label: string;
};

export type FeedbackCreatePayload = {
  topic_id?: number;
  is_freeform: boolean;
  preset_key?: string;
  message?: string;
};

export type Feedback = {
  id: number;
  topic_id: number | null;
  topic_prompt: string;
  preset_key: string | null;
  message: string | null;
  is_freeform: boolean;
  created_at: string;
};

export type TopicUpdatePayload = {
  prompt?: string;
  interval_hours?: number;
  category_tag?: string | null;
  is_active?: boolean;
  with_conclusions?: boolean;
  with_sources?: boolean;
  with_emojis?: boolean;
};

export type UserNotificationSettingsPayload = {
  quiet_hours_enabled?: boolean;
  quiet_hours_start?: number;
  quiet_hours_end?: number;
  quiet_hours_mode?: "silent" | "skip";
};
