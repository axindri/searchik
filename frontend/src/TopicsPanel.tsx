import { useCallback, useEffect, useState } from "react";
import type { FormEvent } from "react";
import {
  Button,
  Cell,
  List,
  Section,
  Spinner,
  Text,
} from "@telegram-apps/telegram-ui";
import {
  createTopic,
  deleteTopic,
  listTopics,
  updateTopic,
} from "./api";
import { DEBUG_INIT_DATA, TOPIC_INTERVAL_OPTIONS } from "./constants";
import type { Topic, TopicIntervalHours } from "./types";

type Props = {
  initData: string;
};

function intervalLabel(hours: number): string {
  const found = TOPIC_INTERVAL_OPTIONS.find((item) => item.value === hours);
  return found?.label ?? `Раз в ${hours} ч.`;
}

export function TopicsPanel({ initData }: Props) {
  const [topics, setTopics] = useState<Topic[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [prompt, setPrompt] = useState("");
  const [intervalHours, setIntervalHours] = useState<TopicIntervalHours>(24);

  const authInitData = initData || DEBUG_INIT_DATA;

  const reload = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const items = await listTopics(authInitData);
      setTopics(items);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Не удалось загрузить темы");
    } finally {
      setLoading(false);
    }
  }, [authInitData]);

  useEffect(() => {
    void reload();
  }, [reload]);

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    const trimmed = prompt.trim();
    if (trimmed.length < 3) {
      setError("Опишите тему подробнее (минимум 3 символа)");
      return;
    }
    setSaving(true);
    setError(null);
    try {
      const created = await createTopic(
        { prompt: trimmed, interval_hours: intervalHours },
        authInitData,
      );
      setTopics((prev) => [created, ...prev]);
      setPrompt("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Не удалось создать тему");
    } finally {
      setSaving(false);
    }
  }

  async function toggleActive(topic: Topic) {
    setError(null);
    try {
      const updated = await updateTopic(
        topic.id,
        { is_active: !topic.is_active },
        authInitData,
      );
      setTopics((prev) => prev.map((item) => (item.id === updated.id ? updated : item)));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Не удалось обновить тему");
    }
  }

  async function removeTopic(topic: Topic) {
    setError(null);
    try {
      await deleteTopic(topic.id, authInitData);
      setTopics((prev) => prev.filter((item) => item.id !== topic.id));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Не удалось удалить тему");
    }
  }

  return (
    <div className="topics">
      <Section header="Новая тема">
        <form className="topic-form" onSubmit={onSubmit}>
          <textarea
            className="topic-textarea"
            value={prompt}
            onChange={(event) => setPrompt(event.target.value)}
            placeholder="Например: свежие слухи про выход новой серии ..."
            rows={4}
          />
          <label className="topic-label">
            Частота проверки
            <select
              className="topic-select"
              value={intervalHours}
              onChange={(event) =>
                setIntervalHours(Number(event.target.value) as TopicIntervalHours)
              }
            >
              {TOPIC_INTERVAL_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </label>
          <Button type="submit" size="l" stretched disabled={saving}>
            {saving ? "Создаём…" : "Следить за темой"}
          </Button>
        </form>
      </Section>

      {error ? <Text className="error">{error}</Text> : null}

      <List>
        <Section header="Мои темы">
          {loading ? (
            <div className="centered compact">
              <Spinner size="m" />
            </div>
          ) : null}
          {!loading && topics.length === 0 ? (
            <Cell subtitle="Пока пусто">Добавьте первую тему для мониторинга</Cell>
          ) : null}
          {topics.map((topic) => (
            <Cell
              key={topic.id}
              subtitle={`${intervalLabel(topic.interval_hours)} · ${
                topic.is_active ? "активна" : "пауза"
              } · ${
                topic.last_run_at
                  ? new Date(topic.last_run_at).toLocaleString()
                  : "ожидает первый прогон"
              }`}
              after={
                <div className="topic-actions">
                  <Button size="s" mode="outline" onClick={() => void toggleActive(topic)}>
                    {topic.is_active ? "Пауза" : "Вкл"}
                  </Button>
                  <Button size="s" mode="outline" onClick={() => void removeTopic(topic)}>
                    Удалить
                  </Button>
                </div>
              }
            >
              {topic.prompt}
            </Cell>
          ))}
        </Section>
      </List>
    </div>
  );
}
