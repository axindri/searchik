import { useCallback, useEffect, useState } from "react";
import type { FormEvent } from "react";
import {
  Badge,
  Button,
  Cell,
  IconButton,
  List,
  Placeholder,
  Progress,
  Section,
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
  updateTopic,
} from "./api";
import { DEBUG_INIT_DATA } from "./constants";
import {
  IconClock,
  IconRepeat,
  IconSearch,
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
  const [prompt, setPrompt] = useState("");
  const [unit, setUnit] = useState<IntervalUnit>("hours");
  const [unitValue, setUnitValue] = useState(1);
  const [nowMs, setNowMs] = useState(() => Date.now());

  const authInitData = initData || DEBUG_INIT_DATA;
  const bounds = sliderBounds(unit);
  const intervalHours = toIntervalHours(unit, unitValue);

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
        { prompt: trimmed, interval_hours: intervalHours },
        authInitData,
      );
      setTopics((prev) => [created, ...prev]);
      setPrompt("");
      setTab("list");
      toast.success("Тема добавлена", "Первая проверка скоро");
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

  return (
    <div className="themes-page">
      <div className="themes-tabs">
        <SegmentedControl>
          <SegmentedControl.Item
            type="button"
            selected={tab === "create"}
            onClick={() => setTab("create")}
          >
            Новая тема
          </SegmentedControl.Item>
          <SegmentedControl.Item
            type="button"
            selected={tab === "list"}
            onClick={() => setTab("list")}
          >
            <span className="tab-label">
              Мои темы
              {!loading ? (
                <Badge type="number" mode="primary">
                  {topics.length}
                </Badge>
              ) : null}
            </span>
          </SegmentedControl.Item>
        </SegmentedControl>
      </div>

      {tab === "create" ? (
        <form className="themes-panel" onSubmit={onSubmit}>
          <List>
            <Section>
              <Textarea
                header="Что отслеживать"
                placeholder="Например: выход новой серии сериала или свежие слухи про персонажа"
                value={prompt}
                onChange={(event) => setPrompt(event.target.value)}
                rows={4}
              />
              <Cell
                before={<IconClock size={22} className="cell-leading-icon" />}
                subtitle={formatUnitValue(unit, unitValue)}
              >
                Частота проверки
              </Cell>
              <div className="interval-unit">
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
              <div className="slider-row">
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
              <div className="form-actions">
                <Button
                  type="submit"
                  size="l"
                  stretched
                  loading={saving}
                  disabled={saving}
                  before={<IconSearch size={20} />}
                >
                  Следить за темой
                </Button>
              </div>
            </Section>
          </List>
        </form>
      ) : (
        <div className="themes-panel">
          <List>
            {loading ? (
              <Section>
                <div className="themes-empty">
                  <Spinner size="m" />
                </div>
              </Section>
            ) : null}

            {!loading && topics.length === 0 ? (
              <Section>
                <Placeholder header="Пока тем нет" className="themes-empty-placeholder">
                  <IconTopicsEmpty className="empty-icon" />
                </Placeholder>
              </Section>
            ) : null}

            {!loading &&
              topics.map((topic) => {
                const progress = getTopicProgress(topic, nowMs);
                return (
                  <Section key={topic.id}>
                    <Cell
                      multiline
                      after={
                        <div className="topic-actions">
                          <IconButton
                            size="s"
                            mode="plain"
                            type="button"
                            aria-label="Удалить тему"
                            className="topic-delete"
                            onClick={() => void removeTopic(topic)}
                          >
                            <IconTrash size={20} />
                          </IconButton>
                          <Switch
                            className="topic-switch"
                            checked={topic.is_active}
                            onChange={() => void toggleActive(topic)}
                          />
                        </div>
                      }
                    >
                      {topic.prompt}
                    </Cell>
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
                  </Section>
                );
              })}
          </List>
        </div>
      )}
    </div>
  );
}
