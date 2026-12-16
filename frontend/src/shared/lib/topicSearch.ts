import { copy } from "@/shared/config/copy";
import type { Topic } from "@/shared/model/types";

export type TopicSearchStatus = NonNullable<Topic["search_status"]>;

export function isTopicSearchBusy(topic: Topic): boolean {
  const state = topic.search_status;
  if (state === "queued" || state === "running") {
    return true;
  }
  // Legacy rows without status while first snapshot is pending.
  if (!state && !topic.last_snapshot?.trim()) {
    return true;
  }
  return false;
}

export function isTopicSearchFailed(topic: Topic): boolean {
  return topic.search_status === "failed";
}

export function topicSearchBusyLabel(topic: Topic): string {
  const state = topic.search_status;
  const hasSnapshot = Boolean(topic.last_snapshot?.trim());
  if (state === "queued") {
    return hasSnapshot ? copy.topicSearchQueued : copy.topicSearchQueuedFirst;
  }
  if (state === "running" || (!state && !hasSnapshot)) {
    return hasSnapshot ? copy.topicSearchRunning : copy.topicSearchRunningFirst;
  }
  return copy.topicSearchRunning;
}