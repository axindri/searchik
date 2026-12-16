import {
  TOPIC_CATEGORIES,
  type TopicCategoryTag,
} from "@/shared/config/topicCategories";
import { cn } from "@/shared/lib/utils";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/shared/ui/select";

const CATEGORY_NONE = "__none__";

type Props = {
  value: TopicCategoryTag | null;
  onChange: (tag: TopicCategoryTag | null) => void;
  id?: string;
  placeholder: string;
  emptyOptionLabel: string;
  className?: string;
  disabled?: boolean;
  /** When set, shows per-tag counts in the dropdown (list filter). */
  categoryCounts?: Partial<Record<TopicCategoryTag, number>>;
};

export function TopicCategorySelect({
  value,
  onChange,
  id,
  placeholder,
  emptyOptionLabel,
  className,
  disabled,
  categoryCounts,
}: Props) {
  const showCounts = categoryCounts !== undefined;
  const categories =
    categoryCounts !== undefined
      ? TOPIC_CATEGORIES.filter((category) => (categoryCounts[category.tag] ?? 0) > 0)
      : TOPIC_CATEGORIES;
  return (
    <Select
      value={value ?? CATEGORY_NONE}
      disabled={disabled}
      onValueChange={(next) =>
        onChange(next === CATEGORY_NONE ? null : (next as TopicCategoryTag))
      }
    >
      <SelectTrigger id={id} className={cn("w-full", className)}>
        <SelectValue placeholder={placeholder} />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value={CATEGORY_NONE}>{emptyOptionLabel}</SelectItem>
        {categories.map((category) => {
          const count = categoryCounts?.[category.tag] ?? 0;
          return (
            <SelectItem key={category.tag} value={category.tag}>
              <span className="flex w-full items-center justify-between gap-3">
                <span className="flex min-w-0 items-center gap-2">
                  <span aria-hidden>{category.emoji}</span>
                  <span>{category.label}</span>
                </span>
                {showCounts && count > 0 ? (
                  <span className="shrink-0 text-muted-foreground tabular-nums">
                    {count}
                  </span>
                ) : null}
              </span>
            </SelectItem>
          );
        })}
      </SelectContent>
    </Select>
  );
}