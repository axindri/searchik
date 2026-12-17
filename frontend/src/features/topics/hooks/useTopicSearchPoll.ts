import { useEffect, useRef } from "react";
import { fetchTopic } from "@/shared/api/client";
import { isTopicSearchBusy } from "@/shared/lib/topicSearch";
import type { Topic } from "@/shared/model/types";

const POLL_MS = 4_000;

function topicSyncToken(topic: Topic): string {
  return [
    topic.search_status ?? "",
    topic.search_error ?? "",
    topic.last_snapshot ?? "",
    topic.last_run_at ?? "",
    topic.next_run_at ?? "",
  ].join("\0");
}

type Options = {
  topic: Topic;
  initData: string;
  onUpdated: (topic: Topic) => void;
  /** Override for admin or tests (default: user fetchTopic). */
  loadTopic?: (topicId: number, initData?: string) => Promise<Topic>;
};

/** Poll one topic while search is queued or running (no full-list refresh). */
export function useTopicSearchPoll({
  topic,
  initData,
  onUpdated,
  loadTopic = fetchTopic,
}: Options): void {
  const onUpdatedRef = useRef(onUpdated);
  onUpdatedRef.current = onUpdated;
  const lastTokenRef = useRef(topicSyncToken(topic));

  useEffect(() => {
    lastTokenRef.current = topicSyncToken(topic);
  }, [topic]);

  useEffect(() => {
    if (!isTopicSearchBusy(topic)) {
      return;
    }

    let cancelled = false;

    async function poll() {
      try {
        const fresh = await loadTopic(topic.id, initData);
        if (cancelled) {
          return;
        }
        const token = topicSyncToken(fresh);
        if (token === lastTokenRef.current) {
          return;
        }
        lastTokenRef.current = token;
        onUpdatedRef.current(fresh);
      } catch {
        // Ignore transient errors; next tick will retry.
      }
    }

    void poll();
    const timer = window.setInterval(() => void poll(), POLL_MS);
    return () => {
      cancelled = true;
      window.clearInterval(timer);
    };
  }, [topic.id, topic.search_status, initData, loadTopic]);
}