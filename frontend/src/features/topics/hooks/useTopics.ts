import { useCallback, useEffect, useState } from "react";
import type { FormEvent } from "react";
import { useSearchParams } from "react-router-dom";
import {
  createTopic,
  deleteTopic,
  listTopics,
  runTopicNow,
  sendTopicSnapshot,
  updateTopic,
} from "@/shared/api/client";
import { copy } from "@/shared/config/copy";
import {
  DEBUG_INIT_DATA,
  TOPIC_PROMPT_MAX_LENGTH,
  TOPIC_PROMPT_MIN_LENGTH,
} from "@/shared/config/constants";
import { useActionLock } from "@/shared/hooks/useActionLock";
import { sliderBounds, toIntervalHours } from "@/shared/lib/interval";
import { appToast } from "@/shared/lib/toast";
import type { IntervalUnit, Topic } from "@/shared/model/types";

export type TopicsTab = "list" | "create";

export function useTopics(initData: string) {
  const [searchParams, setSearchParams] = useSearchParams();
  const { runLocked } = useActionLock();

  const tabParam = searchParams.get("tab");
  const tab: TopicsTab = tabParam === "create" ? "create" : "list";

  const [topics, setTopics] = useState<Topic[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [runningId, setRunningId] = useState<number | null>(null);
  const [sendingId, setSendingId] = useState<number | null>(null);
  const [prompt, setPrompt] = useState("");
  const [unit, setUnit] = useState<IntervalUnit>("hours");
  const [unitValue, setUnitValue] = useState(1);
  const [withConclusions, setWithConclusions] = useState(false);
  const [withSources, setWithSources] = useState(false);
  const [withEmojis, setWithEmojis] = useState(false);
  const [nowMs, setNowMs] = useState(() => Date.now());

  const authInitData = initData || DEBUG_INIT_DATA;
  const intervalHours = toIntervalHours(unit, unitValue);
  const showTabbar = topics.length > 0;

  useEffect(() => {
    const timer = window.setInterval(() => setNowMs(Date.now()), 15_000);
    return () => window.clearInterval(timer);
  }, []);

  function setTab(next: TopicsTab) {
    setSearchParams(next === "create" ? { tab: "create" } : {}, { replace: true });
  }

  function switchUnit(next: IntervalUnit) {
    setUnit(next);
    const nextBounds = sliderBounds(next);
    setUnitValue((prev) => Math.min(Math.max(prev, nextBounds.min), nextBounds.max));
  }

  const reload = useCallback(async () => {
    setLoading(true);
    try {
      const items = await listTopics(authInitData);
      setTopics(items);
    } catch (err) {
      appToast.errorFrom(copy.themesLoadError, err);
    } finally {
      setLoading(false);
    }
  }, [authInitData]);

  useEffect(() => {
    void reload();
  }, [reload]);

  useEffect(() => {
    if (!loading && topics.length === 0 && tab !== "create") {
      setTab("create");
    }
  }, [loading, topics.length, tab]);

  function onTabChange(next: TopicsTab) {
    if (next === "list" && topics.length === 0) {
      setTab("create");
      return;
    }
    setTab(next);
  }

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    const trimmed = prompt.trim();
    if (trimmed.length < TOPIC_PROMPT_MIN_LENGTH) {
      appToast.error(copy.promptTooShort);
      return;
    }
    if (trimmed.length > TOPIC_PROMPT_MAX_LENGTH) {
      appToast.error(copy.promptTooLong);
      return;
    }
    await runLocked(async () => {
      setSaving(true);
      try {
        const created = await createTopic(
          {
            prompt: trimmed,
            interval_hours: intervalHours,
            with_conclusions: withConclusions,
            with_sources: withSources,
            with_emojis: withEmojis,
          },
          authInitData,
        );
        setTopics((prev) => [created, ...prev]);
        setPrompt("");
        setWithConclusions(false);
        setWithSources(false);
        setWithEmojis(false);
        setTab("list");
        appToast.success(copy.watching);
      } catch (err) {
        const message = err instanceof Error ? err.message : "";
        if (message.includes("не создаём") || message.includes("нет подтверждённых")) {
          appToast.error(message || copy.topicNoNews);
        } else if (message.includes("недоступна") || message.includes("запрещён")) {
          appToast.error(message || copy.topicForbidden);
        } else {
          appToast.errorFrom(copy.saveFailed, err);
        }
      } finally {
        setSaving(false);
      }
    });
  }

  async function toggleActive(topic: Topic) {
    try {
      const updated = await updateTopic(topic.id, { is_active: !topic.is_active }, authInitData);
      setTopics((prev) => prev.map((item) => (item.id === updated.id ? updated : item)));
    } catch (err) {
      appToast.errorFrom(copy.saveFailed, err);
    }
  }

  async function toggleConclusions(topic: Topic) {
    try {
      const updated = await updateTopic(
        topic.id,
        { with_conclusions: !topic.with_conclusions },
        authInitData,
      );
      setTopics((prev) => prev.map((item) => (item.id === updated.id ? updated : item)));
    } catch (err) {
      appToast.errorFrom(copy.saveFailed, err);
    }
  }

  async function toggleSources(topic: Topic) {
    try {
      const updated = await updateTopic(
        topic.id,
        { with_sources: !topic.with_sources },
        authInitData,
      );
      setTopics((prev) => prev.map((item) => (item.id === updated.id ? updated : item)));
    } catch (err) {
      appToast.errorFrom(copy.saveFailed, err);
    }
  }

  async function toggleEmojis(topic: Topic) {
    try {
      const updated = await updateTopic(
        topic.id,
        { with_emojis: !topic.with_emojis },
        authInitData,
      );
      setTopics((prev) => prev.map((item) => (item.id === updated.id ? updated : item)));
    } catch (err) {
      appToast.errorFrom(copy.saveFailed, err);
    }
  }

  async function removeTopic(topic: Topic) {
    try {
      await deleteTopic(topic.id, authInitData);
      setTopics((prev) => prev.filter((item) => item.id !== topic.id));
      appToast.success(copy.deleted);
    } catch (err) {
      appToast.errorFrom(copy.deleteFailed, err);
    }
  }

  async function onRunNow(topic: Topic) {
    await runLocked(async () => {
      setRunningId(topic.id);
      try {
        const previousSnapshot = topic.last_snapshot ?? "";
        const updated = await runTopicNow(topic.id, authInitData);
        setTopics((prev) => prev.map((item) => (item.id === updated.id ? updated : item)));
        const nextSnapshot = updated.last_snapshot ?? "";
        if (nextSnapshot !== previousSnapshot) {
          appToast.success(copy.checking);
        }
      } catch (err) {
        appToast.errorFrom(copy.checkFailed, err);
      } finally {
        setRunningId(null);
      }
    });
  }

  async function onSendSnapshot(topic: Topic) {
    if (!topic.last_snapshot) {
      return;
    }
    await runLocked(async () => {
      setSendingId(topic.id);
      try {
        await sendTopicSnapshot(topic.id, authInitData);
        appToast.success(copy.sent);
      } catch (err) {
        appToast.errorFrom(copy.sendFailed, err);
      } finally {
        setSendingId(null);
      }
    });
  }

  return {
    tab,
    topics,
    loading,
    saving,
    runningId,
    sendingId,
    prompt,
    unit,
    unitValue,
    withConclusions,
    withSources,
    withEmojis,
    nowMs,
    showTabbar,
    onTabChange,
    onSubmit,
    toggleActive,
    toggleConclusions,
    toggleSources,
    toggleEmojis,
    removeTopic,
    onRunNow,
    onSendSnapshot,
    onPromptChange: setPrompt,
    switchUnit,
    onUnitValueChange: setUnitValue,
    onWithConclusionsChange: setWithConclusions,
    onWithSourcesChange: setWithSources,
    onWithEmojisChange: setWithEmojis,
  };
}