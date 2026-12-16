import { useEffect, useRef } from "react";
import { fetchTopic } from "@/shared/api/client";
import { isTopicPreparing } from "@/shared/lib/topicSetup";
import type { Topic } from "@/shared/model/types";

const POLL_MS = 4_000;

function topicSyncToken(topic: Topic): string {
  return [
    topic.setup_state ?? "",
    topic.setup_error ?? "",
    topic.last_snapshot ?? "",
    topic.last_run_at ?? "",
    topic.next_run_at ?? "",
  ].join("\0");
}

type Options = {
  topic: Topic;
  initData: string;
  onUpdated: (topic: Topic) => void;
};

/** Poll a single topic while initial setup is in progress (no full-list refresh). */
export function useTopicSetupPoll({ topic, initData, onUpdated }: Options): void {
  const onUpdatedRef = useRef(onUpdated);
  onUpdatedRef.current = onUpdated;
  const lastTokenRef = useRef(topicSyncToken(topic));

  useEffect(() => {
    lastTokenRef.current = topicSyncToken(topic);
  }, [topic]);

  useEffect(() => {
    if (!isTopicPreparing(topic)) {
      return;
    }

    let cancelled = false;

    async function poll() {
      try {
        const fresh = await fetchTopic(topic.id, initData);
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
  }, [topic.id, topic.setup_state, initData]);
}