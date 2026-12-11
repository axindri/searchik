import { useCallback, useEffect, useState } from "react";
import type { FormEvent } from "react";
import {
  Badge,
  Button,
  IconButton,
  Progress,
  SegmentedControl,
  Slider,
  Spinner,
  Switch,
  Text,
  Textarea,
} from "@telegram-apps/telegram-ui";
import {
  createTopic,
  deleteTopic,
  listTopics,
  notifyTopicText,
  previewTopic,
  runTopicNow,
  sendTopicSnapshot,
  updateTopic,
} from "./api";
import { DEBUG_INIT_DATA } from "./constants";
import {
  IconClock,
  IconRepeat,
  IconSearch,
  IconSend,
  IconTopicsEmpty,
  IconTrash,
} from "./icons";
import {
  formatIntervalHours,
  formatUnitValue,
  sliderBounds,
  toIntervalHours,
} from "./interval";
import { getTopicProgress } from "./topicProgress";
import { toastFromError, useToast } from "./toast";
import type { IntervalUnit, Topic } from "./types";

type Props = {
  initData: string;
};

type ThemesTab = "create" | "list";

export function TopicsPanel({ initData }: Props) {
  const toast = useToast();
  const [tab, setTab] = useState<ThemesTab>("list");
  const [topics, setTopics] = useState<Topic[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [previewing, setPreviewing] = useState(false);
  const [sendingPreview, setSendingPreview] = useState(false);
  const [runningId, setRunningId] = useState<number | null>(null);
  const [sendingId, setSendingId] = useState<number | null>(null);
  const [prompt, setPrompt] = useState("");
  const [preview, setPreview] = useState("");
  const [unit, setUnit] = useState<IntervalUnit>("hours");
  const [unitValue, setUnitValue] = useState(1);
  const [nowMs, setNowMs] = useState(() => Date.now());

  const authInitData = initData || DEBUG_INIT_DATA;
  const bounds = sliderBounds(unit);
  const intervalHours = toIntervalHours(unit, unitValue);
  const busy = saving || previewing || sendingPreview;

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
      toast.error("Не удалось загрузить темы", toastFromError(err));
    } finally {
      setLoading(false);
    }
  }, [authInitData, toast]);

  useEffect(() => {
    void reload();
  }, [reload]);

  async function onPreview() {
    const trimmed = prompt.trim();
    if (trimmed.length < 3) {
      toast.error("Опишите тему подробнее");
      return;
    }
    setPreviewing(true);
    try {
      const result = await previewTopic({ prompt: trimmed }, authInitData);
      setPreview(result.snapshot);
      if (result.notified) {
        toast.success("Превью готово", "Отправили в личку");
      } else {
        toast.info("Превью готово", "В личку не ушло — напишите боту /start");
      }
    } catch (err) {
      toast.error("Не удалось сделать превью", toastFromError(err));
    } finally {
      setPreviewing(false);
    }
  }

  async function onSendPreviewNow() {
    const trimmed = prompt.trim();
    const text = preview.trim();
    if (!text) {
      toast.error("Сначала сделайте превью");
      return;
    }
    if (trimmed.length < 3) {
      toast.error("Опишите тему подробнее");
      return;
    }
    setSendingPreview(true);
    try {
      await notifyTopicText({ prompt: trimmed, text }, authInitData);
      toast.success("Отправлено в личку");
    } catch (err) {
      toast.error("Не удалось отправить", toastFromError(err));
    } finally {
      setSendingPreview(false);
    }
  }

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    const trimmed = prompt.trim();
    if (trimmed.length < 3) {
      toast.error("Опишите тему подробнее");
      return;
    }
    setSaving(true);
    try {
      const created = await createTopic(
        {
          prompt: trimmed,
          interval_hours: intervalHours,
          initial_snapshot: preview.trim() || undefined,
        },
        authInitData,
      );
      setTopics((prev) => [created, ...prev]);
      setPrompt("");
      setPreview("");
      setTab("list");
      toast.success("Тема добавлена");
    } catch (err) {
      toast.error("Не удалось создать тему", toastFromError(err));
    } finally {
      setSaving(false);
    }
  }

  async function toggleActive(topic: Topic) {
    try {
      const updated = await updateTopic(
        topic.id,
        { is_active: !topic.is_active },
        authInitData,
      );
      setTopics((prev) => prev.map((item) => (item.id === updated.id ? updated : item)));
      toast.info(updated.is_active ? "Тема снова активна" : "Тема на паузе");
    } catch (err) {
      toast.error("Не удалось обновить тему", toastFromError(err));
    }
  }

  async function removeTopic(topic: Topic) {
    try {
      await deleteTopic(topic.id, authInitData);
      setTopics((prev) => prev.filter((item) => item.id !== topic.id));
      toast.success("Тема удалена");
    } catch (err) {
      toast.error("Не удалось удалить тему", toastFromError(err));
    }
  }

  async function onRunNow(topic: Topic) {
    setRunningId(topic.id);
    try {
      const updated = await runTopicNow(topic.id, authInitData);
      setTopics((prev) => prev.map((item) => (item.id === updated.id ? updated : item)));
      toast.success("Проверка запущена");
    } catch (err) {
      toast.error("Не удалось проверить сейчас", toastFromError(err));
    } finally {
      setRunningId(null);
    }
  }

  async function onSendSnapshot(topic: Topic) {
    setSendingId(topic.id);
    try {
      await sendTopicSnapshot(topic.id, authInitData);
      toast.success("Снимок отправлен в личку");
    } catch (err) {
      toast.error("Не удалось отправить снимок", toastFromError(err));
    } finally {
      setSendingId(null);
    }
  }

  return (
    <div className="themes-shell">
      <div className="themes-scroll">
        {tab === "list" ? (
          <div className="feed">
            <div className="feed-head">
              <div>
                <Text weight="2" className="feed-title">
                  Ваши темы
                </Text>
                <Text className="feed-sub">
                  Пишем в личку, только когда появляется новое
                </Text>
              </div>
              {!loading ? (
                <Badge type="number" mode="primary" className="topics-count-badge">
                  {topics.length}
                </Badge>
              ) : null}
            </div>

            {loading ? (
              <div className="feed-loading">
                <Spinner size="m" />
              </div>
            ) : null}

            {!loading && topics.length === 0 ? (
              <div className="feed-empty">
                <IconTopicsEmpty className="empty-icon" />
                <Text weight="2" className="feed-empty-title">
                  Пока тем нет
                </Text>
                <Text className="feed-empty-text">
                  Добавьте первую — и Поисковичок начнёт следить
                </Text>
                <Button size="m" onClick={() => setTab("create")}>
                  Новая тема
                </Button>
              </div>
            ) : null}

            {!loading &&
              topics.map((topic) => {
                const progress = getTopicProgress(topic, nowMs);
                const topicBusy = runningId === topic.id || sendingId === topic.id;
                return (
                  <article
                    key={topic.id}
                    className={`topic-card ${topic.is_active ? "" : "is-paused"}`}
                  >
                    <div className="topic-card-top">
                      <Text weight="2" className="topic-card-prompt">
                        {topic.prompt}
                      </Text>
                      <Switch
                        checked={topic.is_active}
                        onChange={() => void toggleActive(topic)}
                      />
                    </div>

                    <div className="topic-meta">
                      <span className="topic-chip">
                        <IconRepeat size={13} />
                        {formatIntervalHours(topic.interval_hours)}
                      </span>
                      <span className="topic-chip topic-chip-accent">
                        <IconClock size={13} />
                        {progress.nextLabel}
                      </span>
                    </div>

                    <div className="topic-progress">
                      <Progress value={progress.value} />
                    </div>

                    <div className="topic-card-actions">
                      <Button
                        type="button"
                        size="s"
                        mode="bezeled"
                        loading={runningId === topic.id}
                        disabled={topicBusy}
                        onClick={() => void onRunNow(topic)}
                      >
                        Сейчас
                      </Button>
                      <Button
                        type="button"
                        size="s"
                        mode="bezeled"
                        before={<IconSend size={15} />}
                        loading={sendingId === topic.id}
                        disabled={topicBusy || !topic.last_snapshot}
                        onClick={() => void onSendSnapshot(topic)}
                      >
                        В личку
                      </Button>
                      <IconButton
                        size="s"
                        mode="plain"
                        type="button"
                        aria-label="Удалить тему"
                        className="topic-delete"
                        onClick={() => void removeTopic(topic)}
                      >
                        <IconTrash size={18} />
                      </IconButton>
                    </div>
                  </article>
                );
              })}
          </div>
        ) : (
          <form className="composer" onSubmit={onSubmit}>
            <div className="composer-head">
              <Text weight="2" className="feed-title">
                Новая тема
              </Text>
              <Text className="feed-sub">
                Опишите, за чем следить — как сообщение боту
              </Text>
            </div>

            <div className="composer-card">
              <Textarea
                placeholder="Например: выход новой серии сериала или свежие слухи про персонажа"
                value={prompt}
                onChange={(event) => {
                  setPrompt(event.target.value);
                  setPreview("");
                }}
                rows={5}
              />
            </div>

            <div className="composer-card composer-schedule">
              <div className="composer-schedule-row">
                <div>
                  <Text weight="2">Как часто проверять</Text>
                  <Text className="composer-schedule-value">
                    {formatUnitValue(unit, unitValue)}
                  </Text>
                </div>
                <IconClock size={22} className="cell-leading-icon" />
              </div>
              <SegmentedControl>
                <SegmentedControl.Item
                  type="button"
                  selected={unit === "hours"}
                  onClick={() => switchUnit("hours")}
                >
                  Часы
                </SegmentedControl.Item>
                <SegmentedControl.Item
                  type="button"
                  selected={unit === "days"}
                  onClick={() => switchUnit("days")}
                >
                  Дни
                </SegmentedControl.Item>
              </SegmentedControl>
              <Slider
                min={bounds.min}
                max={bounds.max}
                step={bounds.step}
                value={unitValue}
                onChange={(value) => setUnitValue(value)}
                before={<Text>{unit === "hours" ? "1ч" : "1д"}</Text>}
                after={<Text>{unit === "hours" ? "24ч" : "30д"}</Text>}
              />
            </div>

            {preview ? (
              <div className="composer-card composer-preview">
                <div className="composer-preview-head">
                  <Text weight="2">Превью снимка</Text>
                  <Button
                    type="button"
                    size="s"
                    mode="plain"
                    loading={sendingPreview}
                    disabled={busy}
                    before={<IconSend size={15} />}
                    onClick={() => void onSendPreviewNow()}
                  >
                    В личку
                  </Button>
                </div>
                <Textarea
                  value={preview}
                  onChange={(event) => setPreview(event.target.value)}
                  rows={7}
                />
              </div>
            ) : null}

            <div className="composer-footer">
              <Button
                type="button"
                size="l"
                mode="bezeled"
                stretched
                loading={previewing}
                disabled={busy}
                onClick={() => void onPreview()}
              >
                Превью
              </Button>
              <Button
                type="submit"
                size="l"
                stretched
                loading={saving}
                disabled={busy}
                before={<IconSearch size={18} />}
              >
                Следить
              </Button>
            </div>
          </form>
        )}
      </div>

      <nav className="bottom-nav" aria-label="Основное меню">
        <button
          type="button"
          className={`bottom-nav-item ${tab === "list" ? "is-active" : ""}`}
          onClick={() => setTab("list")}
        >
          <IconRepeat size={20} />
          <span>
            Темы
            {!loading && topics.length > 0 ? ` · ${topics.length}` : ""}
          </span>
        </button>
        <button
          type="button"
          className={`bottom-nav-item ${tab === "create" ? "is-active" : ""}`}
          onClick={() => setTab("create")}
        >
          <IconSearch size={20} />
          <span>Новая</span>
        </button>
      </nav>
    </div>
  );
}
