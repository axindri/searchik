import { useCallback, useEffect, useRef, useState } from "react";
import type { FormEvent } from "react";
import {
  Button,
  ButtonCell,
  Cell,
  List,
  Placeholder,
  Progress,
  Section,
  SegmentedControl,
  Slider,
  Spinner,
  Switch,
  Tabbar,
  Text,
  Textarea,
} from "@telegram-apps/telegram-ui";
import { Icon28AddCircle } from "@telegram-apps/telegram-ui/dist/icons/28/add_circle";
import { Icon28Chat } from "@telegram-apps/telegram-ui/dist/icons/28/chat";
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
import { IconTopicsEmpty } from "./icons";
import {
  formatIntervalHours,
  formatUnitValue,
  sliderBounds,
  toIntervalHours,
} from "./interval";
import { getTopicProgress } from "./topicProgress";
import { useToast } from "./toast";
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
  const actionLock = useRef(false);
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
    } catch {
      toast.error("Темы не загрузились");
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
      toast.error("Напишите тему подробнее");
      return;
    }
    if (actionLock.current) {
      return;
    }
    actionLock.current = true;
    setPreviewing(true);
    try {
      const result = await previewTopic({ prompt: trimmed }, authInitData);
      setPreview(result.snapshot);
    } catch {
      toast.error("Не получилось найти");
    } finally {
      actionLock.current = false;
      setPreviewing(false);
    }
  }

  async function onSendPreviewNow() {
    const trimmed = prompt.trim();
    const text = preview.trim();
    if (!text || trimmed.length < 3) {
      toast.error("Нечего отправлять");
      return;
    }
    if (actionLock.current) {
      return;
    }
    actionLock.current = true;
    setSendingPreview(true);
    try {
      await notifyTopicText({ prompt: trimmed, text }, authInitData);
      toast.success("Отправлено");
    } catch {
      toast.error("Не отправилось");
    } finally {
      actionLock.current = false;
      setSendingPreview(false);
    }
  }

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    const trimmed = prompt.trim();
    if (trimmed.length < 3) {
      toast.error("Напишите тему подробнее");
      return;
    }
    if (actionLock.current) {
      return;
    }
    actionLock.current = true;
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
      toast.success("Следим");
    } catch {
      toast.error("Не сохранилось");
    } finally {
      actionLock.current = false;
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
    } catch {
      toast.error("Не сохранилось");
    }
  }

  async function removeTopic(topic: Topic) {
    try {
      await deleteTopic(topic.id, authInitData);
      setTopics((prev) => prev.filter((item) => item.id !== topic.id));
      toast.success("Удалено");
    } catch {
      toast.error("Не удалилось");
    }
  }

  async function onRunNow(topic: Topic) {
    if (actionLock.current) {
      return;
    }
    actionLock.current = true;
    setRunningId(topic.id);
    try {
      const updated = await runTopicNow(topic.id, authInitData);
      setTopics((prev) => prev.map((item) => (item.id === updated.id ? updated : item)));
      toast.success("Проверяем");
    } catch {
      toast.error("Не получилось проверить");
    } finally {
      actionLock.current = false;
      setRunningId(null);
    }
  }

  async function onSendSnapshot(topic: Topic) {
    if (actionLock.current || !topic.last_snapshot) {
      return;
    }
    actionLock.current = true;
    setSendingId(topic.id);
    try {
      await sendTopicSnapshot(topic.id, authInitData);
      toast.success("Отправлено");
    } catch {
      toast.error("Не отправилось");
    } finally {
      actionLock.current = false;
      setSendingId(null);
    }
  }

  return (
    <>
      <div key={tab} className="screen-enter">
      {tab === "list" ? (
        <List>
          {loading ? (
            <Section>
              <div className="kit-center">
                <Spinner size="m" />
              </div>
            </Section>
          ) : null}

          {!loading && topics.length === 0 ? (
            <Section>
              <Placeholder header="Пока тем нет">
                <IconTopicsEmpty className="empty-icon" />
              </Placeholder>
            </Section>
          ) : null}

          {!loading &&
            topics.map((topic) => {
              const progress = getTopicProgress(topic, nowMs);
              const topicBusy = runningId === topic.id || sendingId === topic.id;
              return (
                <Section key={topic.id}>
                  <Cell
                    multiline
                    subtitle={`${formatIntervalHours(topic.interval_hours)} · ${progress.nextLabel}`}
                    after={
                      <Switch
                        checked={topic.is_active}
                        onChange={() => void toggleActive(topic)}
                      />
                    }
                  >
                    {topic.prompt}
                  </Cell>
                  <div className="kit-pad">
                    <Progress value={progress.value} />
                  </div>
                  <ButtonCell disabled={topicBusy} onClick={() => void onRunNow(topic)}>
                    {runningId === topic.id ? "Проверяем…" : "Проверить"}
                  </ButtonCell>
                  <ButtonCell
                    disabled={topicBusy || !topic.last_snapshot}
                    onClick={() => void onSendSnapshot(topic)}
                  >
                    {sendingId === topic.id
                      ? "Отправляем…"
                      : topic.last_snapshot
                        ? "Отправить в чат"
                        : "Пока нет результата"}
                  </ButtonCell>
                  <ButtonCell mode="destructive" onClick={() => void removeTopic(topic)}>
                    Удалить
                  </ButtonCell>
                </Section>
              );
            })}
        </List>
      ) : (
        <form onSubmit={onSubmit}>
          <List>
            <Section header="Новая тема">
              <Textarea
                header="Тема"
                placeholder="Например: выход новой серии сериала"
                value={prompt}
                onChange={(event) => {
                  setPrompt(event.target.value);
                  setPreview("");
                }}
                rows={4}
              />
              <Cell subtitle={formatUnitValue(unit, unitValue)}>Как часто</Cell>
              <div className="kit-pad">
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
              </div>
              <div className="kit-pad">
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
                <Textarea
                  header="Что нашлось"
                  value={preview}
                  onChange={(event) => setPreview(event.target.value)}
                  rows={6}
                />
              ) : null}
              <div className="section-action">
                <Button
                  type="button"
                  size="l"
                  mode="bezeled"
                  stretched
                  loading={previewing}
                  disabled={busy}
                  onClick={() => void onPreview()}
                >
                  {previewing ? "Ищем…" : "Найти сейчас"}
                </Button>
                {preview ? (
                  <Button
                    type="button"
                    size="l"
                    mode="bezeled"
                    stretched
                    loading={sendingPreview}
                    disabled={busy}
                    onClick={() => void onSendPreviewNow()}
                  >
                    Отправить в чат
                  </Button>
                ) : null}
                <Button type="submit" size="l" stretched loading={saving} disabled={busy}>
                  Следить за темой
                </Button>
              </div>
            </Section>
          </List>
        </form>
      )}
      </div>

      <Tabbar className="app-tabbar">
        <Tabbar.Item
          text={loading ? "Темы" : `Темы ${topics.length}`}
          selected={tab === "list"}
          onClick={() => setTab("list")}
        >
          <span className={tab === "list" ? "tab-icon tab-icon-on" : "tab-icon"}>
            <Icon28Chat />
          </span>
        </Tabbar.Item>
        <Tabbar.Item text="Новая" selected={tab === "create"} onClick={() => setTab("create")}>
          <span className={tab === "create" ? "tab-icon tab-icon-on" : "tab-icon"}>
            <Icon28AddCircle />
          </span>
        </Tabbar.Item>
      </Tabbar>
    </>
  );
}
