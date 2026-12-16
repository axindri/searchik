import { DAY_INTERVAL, HOUR_INTERVAL } from "@/shared/config/constants";
import type { IntervalUnit } from "@/shared/model/types";

function pluralRu(value: number, one: string, few: string, many: string): string {
  const mod10 = value % 10;
  const mod100 = value % 100;
  if (mod10 === 1 && mod100 !== 11) {
    return one;
  }
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) {
    return few;
  }
  return many;
}

export function formatIntervalHours(hours: number): string {
  if (hours % 24 === 0) {
    const days = hours / 24;
    return `Раз в ${days} ${pluralRu(days, "день", "дня", "дней")}`;
  }
  return `Раз в ${hours} ${pluralRu(hours, "час", "часа", "часов")}`;
}

export function formatUnitValue(unit: IntervalUnit, value: number): string {
  if (unit === "hours") {
    return `${value} ${pluralRu(value, "час", "часа", "часов")}`;
  }
  return `${value} ${pluralRu(value, "день", "дня", "дней")}`;
}

export function toIntervalHours(unit: IntervalUnit, value: number): number {
  if (unit === "days") {
    return value * 24;
  }
  return value;
}

export function fromIntervalHours(hours: number): {
  unit: IntervalUnit;
  unitValue: number;
} {
  if (hours >= 24 && hours % 24 === 0) {
    return { unit: "days", unitValue: hours / 24 };
  }
  return { unit: "hours", unitValue: hours };
}

export function sliderBounds(unit: IntervalUnit) {
  return unit === "hours" ? HOUR_INTERVAL : DAY_INTERVAL;
}

/** Short label for slider min/max edges (e.g. «1 ч», «30 д»). */
export function formatUnitValueShort(unit: IntervalUnit, value: number): string {
  if (unit === "hours") {
    return `${value} ч`;
  }
  return `${value} д`;
}
