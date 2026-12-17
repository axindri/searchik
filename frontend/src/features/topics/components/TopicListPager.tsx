import { ChevronLeft, ChevronRight } from "lucide-react";
import { copy } from "@/shared/config/copy";
import { TOPICS_LIST_PAGE_SIZE } from "@/shared/config/constants";
import { clampPage, totalPages } from "@/shared/lib/paginate";
import { Button } from "@/shared/ui/button";
import { iconMonoClass } from "@/shared/ui/app-icon";

type Props = {
  page: number;
  totalItems: number;
  pageSize?: number;
  onPageChange: (page: number) => void;
  disabled?: boolean;
};

export function TopicListPager({
  page,
  totalItems,
  pageSize = TOPICS_LIST_PAGE_SIZE,
  onPageChange,
  disabled = false,
}: Props) {
  const pages = totalPages(totalItems, pageSize);
  if (pages <= 1) {
    return null;
  }

  const current = clampPage(page, pages);

  return (
    <nav
      aria-label={copy.topicsPaginationLabel}
      className="flex items-center justify-between gap-3 pt-2"
    >
      <Button
        type="button"
        variant="outline"
        size="sm"
        className="min-h-11 flex-1"
        disabled={disabled || current <= 1}
        onClick={() => onPageChange(current - 1)}
      >
        <ChevronLeft data-icon="inline-start" className={iconMonoClass} />
        {copy.topicsPagePrev}
      </Button>
      <p className="shrink-0 text-sm text-muted-foreground">
        <span className="sr-only">{copy.topicsPageStatus}</span>
        <span className="tabular-nums">
          {current} / {pages}
        </span>
      </p>
      <Button
        type="button"
        variant="outline"
        size="sm"
        className="min-h-11 flex-1"
        disabled={disabled || current >= pages}
        onClick={() => onPageChange(current + 1)}
      >
        {copy.topicsPageNext}
        <ChevronRight data-icon="inline-end" className={iconMonoClass} />
      </Button>
    </nav>
  );
}