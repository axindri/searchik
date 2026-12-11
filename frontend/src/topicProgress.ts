import type { Topic } from "./types";

export type TopicProgress = {
  value: number;
  label: string;
  nextLabel: string;
};

function formatRemaining(ms: number): string {
  if (ms <= 0) {
    return "скоро";
  }
  const totalMinutes = Math.ceil(ms / 60_000);
  if (totalMinutes < 60) {
    return `через ${totalMinutes} мин`;
  }
  const totalHours = Math.floor(totalMinutes / 60);
  if (totalHours < 24) {
    const minutes = totalMinutes % 60;
    if (minutes === 0) {
      return `через ${totalHours} ч`;
    }
    return `через ${totalHours} ч ${minutes} мин`;
  }
  const days = Math.floor(totalHours / 24);
  const hours = totalHours % 24;
  if (hours === 0) {
    return `через ${days} д`;
  }
  return `через ${days} д ${hours} ч`;
}

export function getTopicProgress(topic: Topic, nowMs = Date.now()): TopicProgress {
  if (!topic.is_active) {
    return {
      value: 0,
      label: "На паузе",
      nextLabel: "Проверки остановлены",
    };
  }

  if (!topic.next_run_at) {
    return {
      value: 100,
      label: "Ожидает первый прогон",
      nextLabel: "Запуск скоро",
    };
  }

  const nextMs = new Date(topic.next_run_at).getTime();
  const intervalMs = Math.max(topic.interval_hours, 1) * 60 * 60 * 1000;
  const startMs = topic.last_run_at
    ? new Date(topic.last_run_at).getTime()
    : nextMs - intervalMs;

  const total = Math.max(nextMs - startMs, 1);
  const elapsed = Math.min(Math.max(nowMs - startMs, 0), total);
  const remaining = nextMs - nowMs;
  const value = Math.round((elapsed / total) * 100);

  if (remaining <= 0) {
    return {
      value: 100,
      label: topic.last_run_at
        ? `Проверка: ${new Date(topic.last_run_at).toLocaleString()}`
        : "Ожидает прогон",
      nextLabel: "Ожидает прогон",
    };
  }

  return {
    value,
    label: topic.last_run_at
      ? `Проверка: ${new Date(topic.last_run_at).toLocaleString()}`
      : "Ожидает первый прогон",
    nextLabel: formatRemaining(remaining),
  };
}
