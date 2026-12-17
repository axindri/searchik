export type UserProfile = {
  telegram_id: number;
  username: string | null;
  first_name: string | null;
  last_name: string | null;
  language_code: string | null;
  photo_url: string | null;
  is_premium: boolean;
  is_admin?: boolean;
  raw_user: Record<string, unknown>;
  created_at?: string | null;
  updated_at?: string | null;
  is_new?: boolean;
  quiet_hours_enabled?: boolean;
  quiet_hours_start?: number;
  quiet_hours_end?: number;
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
  search_status?: "idle" | "queued" | "running" | "failed";
  search_error?: string | null;
  created_at?: string | null;
  updated_at?: string | null;
};

export type TopicCreatePayload = {
  prompt: string;
  interval_hours: number;
  category_tag?: string | null;
  with_conclusions?: boolean;
  with_sources?: boolean;
  with_emojis?: boolean;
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
};

export type AdminUser = {
  id: number;
  telegram_id: number;
  username: string | null;
  first_name: string | null;
  last_name: string | null;
  photo_url: string | null;
  is_premium: boolean;
  quiet_hours_enabled: boolean;
  created_at: string | null;
  updated_at: string | null;
  topic_count: number;
  active_topic_count: number;
};

export type AdminUserList = {
  items: AdminUser[];
  total: number;
};

export type AdminTopic = Topic & {
  user_id: number;
  user_telegram_id: number;
  user_username: string | null;
  user_first_name: string | null;
  user_last_name: string | null;
};

export type AdminTopicList = {
  items: AdminTopic[];
  total: number;
};
