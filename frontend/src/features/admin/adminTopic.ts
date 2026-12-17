import type { AdminTopic, Topic } from "@/shared/model/types";

export function adminTopicToTopic(topic: AdminTopic): Topic {
  return {
    id: topic.id,
    prompt: topic.prompt,
    category_tag: topic.category_tag,
    interval_hours: topic.interval_hours,
    is_active: topic.is_active,
    with_conclusions: topic.with_conclusions,
    with_sources: topic.with_sources,
    with_emojis: topic.with_emojis,
    last_run_at: topic.last_run_at,
    next_run_at: topic.next_run_at,
    last_snapshot: topic.last_snapshot,
    search_status: topic.search_status,
    search_error: topic.search_error,
    created_at: topic.created_at,
    updated_at: topic.updated_at,
  };
}

export function mergeAdminTopic(base: AdminTopic, patch: Topic): AdminTopic {
  return {
    ...base,
    ...patch,
    user_id: base.user_id,
    user_telegram_id: base.user_telegram_id,
    user_username: base.user_username,
    user_first_name: base.user_first_name,
    user_last_name: base.user_last_name,
  };
}