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
import {
  type TopicCategoryTag,
  type TopicTemplateDef,
  TOPIC_CATEGORIES,
} from "@/shared/config/topicCategories";
import { fromIntervalHours, sliderBounds, toIntervalHours } from "@/shared/lib/interval";
import { appToast } from "@/shared/lib/toast";
import type { TopicEditDraft } from "@/features/topics/components/TopicEditSheet";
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
  const [categoryTag, setCategoryTag] = useState<TopicCategoryTag | null>(null);
  const [selectedTemplateId, setSelectedTemplateId] = useState<string | null>(null);
  const [editingTopic, setEditingTopic] = useState<Topic | null>(null);
  const [editOpen, setEditOpen] = useState(false);
  const [editSaving, setEditSaving] = useState(false);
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
    setSelectedTemplateId(null);
  }

  function onCategoryChange(next: TopicCategoryTag | null) {
    setCategoryTag(next);
    setSelectedTemplateId(null);
  }

  function clearCreatePrompt() {
    setPrompt("");
    setSelectedTemplateId(null);
  }

  function applyTopicTemplate(template: TopicTemplateDef, tag: TopicCategoryTag) {
    const { unit: nextUnit, unitValue: nextUnitValue } = fromIntervalHours(
      template.intervalHours,
    );
    setCategoryTag(tag);
    setSelectedTemplateId(template.id);
    setPrompt(template.prompt);
    setUnit(nextUnit);
    setUnitValue(nextUnitValue);
    setWithConclusions(template.withConclusions);
    setWithSources(template.withSources);
    setWithEmojis(template.withEmojis);
  }

  const activeCategory = categoryTag
    ? (TOPIC_CATEGORIES.find((item) => item.tag === categoryTag) ?? null)
    : null;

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
            category_tag: categoryTag,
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
        setCategoryTag(null);
        setSelectedTemplateId(null);
        setTab("list");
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

  function openTopicEdit(topic: Topic) {
    setEditingTopic(topic);
    setEditOpen(true);
  }

  async function saveTopicEdit(topicId: number, draft: TopicEditDraft) {
    const trimmed = draft.prompt.trim();
    if (trimmed.length < TOPIC_PROMPT_MIN_LENGTH) {
      appToast.error(copy.promptTooShort);
      return;
    }
    await runLocked(async () => {
      setEditSaving(true);
      try {
        const updated = await updateTopic(
          topicId,
          {
            prompt: trimmed,
            interval_hours: draft.interval_hours,
            category_tag: draft.category_tag,
            with_conclusions: draft.with_conclusions,
            with_sources: draft.with_sources,
            with_emojis: draft.with_emojis,
          },
          authInitData,
        );
        setTopics((prev) => prev.map((item) => (item.id === updated.id ? updated : item)));
        setEditOpen(false);
        setEditingTopic(null);
      } catch (err) {
        appToast.errorFrom(copy.saveFailed, err);
      } finally {
        setEditSaving(false);
      }
    });
  }

  async function removeTopic(topic: Topic) {
    try {
      await deleteTopic(topic.id, authInitData);
      setTopics((prev) => prev.filter((item) => item.id !== topic.id));
    } catch (err) {
      appToast.errorFrom(copy.deleteFailed, err);
    }
  }

  async function onRunNow(topic: Topic) {
    await runLocked(async () => {
      setRunningId(topic.id);
      try {
        const updated = await runTopicNow(topic.id, authInitData);
        setTopics((prev) => prev.map((item) => (item.id === updated.id ? updated : item)));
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
    switchUnit,
    onUnitValueChange: (value: number) => {
      setUnitValue(value);
      setSelectedTemplateId(null);
    },
    onWithConclusionsChange: (value: boolean) => {
      setWithConclusions(value);
      setSelectedTemplateId(null);
    },
    onWithSourcesChange: (value: boolean) => {
      setWithSources(value);
      setSelectedTemplateId(null);
    },
    onWithEmojisChange: (value: boolean) => {
      setWithEmojis(value);
      setSelectedTemplateId(null);
    },
    categoryTag,
    activeCategory,
    selectedTemplateId,
    onCategoryChange,
    applyTopicTemplate,
    editingTopic,
    editOpen,
    editSaving,
    openTopicEdit,
    setEditOpen,
    saveTopicEdit,
    onPromptChange: (value: string) => {
      setPrompt(value);
      setSelectedTemplateId(null);
    },
    clearCreatePrompt,
  };
}