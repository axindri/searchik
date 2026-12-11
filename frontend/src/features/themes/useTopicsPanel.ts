import { useCallback, useEffect, useState } from "react";
import type { FormEvent } from "react";
import {
  createTopic,
  deleteTopic,
  listTopics,
  runTopicNow,
  sendTopicSnapshot,
  updateTopic,
} from "../../api";
import { useToast } from "../../components/toast";
import { DEBUG_INIT_DATA } from "../../constants";
import { copy } from "../../copy";
import { useActionLock } from "../../hooks/useActionLock";
import { sliderBounds, toIntervalHours } from "../../lib/interval";
import type { IntervalUnit, Topic } from "../../types";
import type { ThemesTab } from "./ThemesTabbar";

export function useTopicsPanel(initData: string) {
  const toast = useToast();
  const { runLocked } = useActionLock();

  const [tab, setTab] = useState<ThemesTab>("list");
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
  const [nowMs, setNowMs] = useState(() => Date.now());

  const authInitData = initData || DEBUG_INIT_DATA;
  const intervalHours = toIntervalHours(unit, unitValue);
  const busy = saving;
  const showTabbar = topics.length > 0;

  useEffect(() => {
    const timer = window.setInterval(() => setNowMs(Date.now()), 15_000);
    return () => window.clearInterval(timer);
  }, []);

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
      toast.errorFrom(copy.themesLoadError, err);
    } finally {
      setLoading(false);
    }
  }, [authInitData, toast]);

  useEffect(() => {
    void reload();
  }, [reload]);

  useEffect(() => {
    if (!loading && topics.length === 0 && tab !== "create") {
      setTab("create");
    }
  }, [loading, topics.length, tab]);

  function onTabChange(next: ThemesTab) {
    if (next === "list" && topics.length === 0) {
      setTab("create");
      return;
    }
    setTab(next);
  }

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    const trimmed = prompt.trim();
    if (trimmed.length < 3) {
      toast.error(copy.promptTooShort);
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
          },
          authInitData,
        );
        setTopics((prev) => [created, ...prev]);
        setPrompt("");
        setWithConclusions(false);
        setWithSources(false);
        setTab("list");
        toast.success(copy.watching);
      } catch (err) {
        toast.errorFrom(copy.saveFailed, err);
      } finally {
        setSaving(false);
      }
    });
  }

  async function toggleActive(topic: Topic) {
    try {
      const updated = await updateTopic(
        topic.id,
        { is_active: !topic.is_active },
        authInitData,
      );
      setTopics((prev) => prev.map((item) => (item.id === updated.id ? updated : item)));
    } catch (err) {
      toast.errorFrom(copy.saveFailed, err);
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
      toast.errorFrom(copy.saveFailed, err);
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
      toast.errorFrom(copy.saveFailed, err);
    }
  }

  async function removeTopic(topic: Topic) {
    try {
      await deleteTopic(topic.id, authInitData);
      setTopics((prev) => prev.filter((item) => item.id !== topic.id));
      toast.success(copy.deleted);
    } catch (err) {
      toast.errorFrom(copy.deleteFailed, err);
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
        if (nextSnapshot === previousSnapshot) {
          toast.info(copy.nothingNew);
        } else {
          toast.success(copy.checking);
        }
      } catch (err) {
        toast.errorFrom(copy.checkFailed, err);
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
        toast.success(copy.sent);
      } catch (err) {
        toast.errorFrom(copy.sendFailed, err);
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
    nowMs,
    busy,
    showTabbar,
    onTabChange,
    onSubmit,
    toggleActive,
    toggleConclusions,
    toggleSources,
    removeTopic,
    onRunNow,
    onSendSnapshot,
    onPromptChange: setPrompt,
    switchUnit,
    onUnitValueChange: setUnitValue,
    onWithConclusionsChange: setWithConclusions,
    onWithSourcesChange: setWithSources,
  };
}
