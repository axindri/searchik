import { TOPICS_LIST_PAGE_SIZE } from "@/shared/config/constants";

export function totalPages(
  totalItems: number,
  pageSize: number = TOPICS_LIST_PAGE_SIZE,
): number {
  if (totalItems <= 0) {
    return 1;
  }
  return Math.ceil(totalItems / pageSize);
}

export function clampPage(page: number, total: number): number {
  if (total <= 0) {
    return 1;
  }
  return Math.min(Math.max(1, page), total);
}

export function slicePage<T>(items: T[], page: number, pageSize: number = TOPICS_LIST_PAGE_SIZE): T[] {
  const start = (page - 1) * pageSize;
  return items.slice(start, start + pageSize);
}