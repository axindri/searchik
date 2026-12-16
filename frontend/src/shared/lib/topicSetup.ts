import type { Topic } from "@/shared/model/types";

export function isTopicPreparing(topic: Topic): boolean {
  const state = topic.setup_state;
  if (state === "queued" || state === "running") {
    return true;
  }
  if (!state && !topic.last_snapshot?.trim()) {
    return true;
  }
  return false;
}

export function isTopicSetupFailed(topic: Topic): boolean {
  return topic.setup_state === "failed";
}