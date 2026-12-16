import {
  TOPIC_CATEGORIES,
  TOPIC_CATEGORY_CHIP_CLASS,
  type TopicCategoryTag,
} from "@/shared/config/topicCategories";
import { cn } from "@/shared/lib/utils";
import { ToggleGroup, ToggleGroupItem } from "@/shared/ui/toggle-group";

type Props = {
  value: TopicCategoryTag | null;
  onChange: (tag: TopicCategoryTag | null) => void;
  className?: string;
};

export function TopicCategoryChips({ value, onChange, className }: Props) {
  return (
    <div
      className={cn(
        "-mx-1 overflow-x-auto overscroll-x-contain pb-0.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden",
        className,
      )}
    >
      <ToggleGroup
        type="single"
        size="sm"
        value={value ?? ""}
        onValueChange={(next) => onChange(next ? (next as TopicCategoryTag) : null)}
        variant="outline"
        className="flex w-max min-w-full flex-nowrap justify-start gap-2 px-1"
      >
        {TOPIC_CATEGORIES.map((category) => (
          <ToggleGroupItem
            key={category.tag}
            value={category.tag}
            className={cn(
              "inline-flex min-h-9 shrink-0 items-center gap-1.5 rounded-4xl px-3 text-sm font-normal",
              TOPIC_CATEGORY_CHIP_CLASS[category.tag],
            )}
            aria-label={category.label}
          >
            <span className="text-base leading-none" aria-hidden>
              {category.emoji}
            </span>
            <span>{category.label}</span>
          </ToggleGroupItem>
        ))}
      </ToggleGroup>
    </div>
  );
}