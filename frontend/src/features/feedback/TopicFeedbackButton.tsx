import { CircleHelp } from "lucide-react";
import { useFeedback } from "@/features/feedback/feedback-context";
import { copy } from "@/shared/config/copy";
import { cn } from "@/shared/lib/utils";
import { Button } from "@/shared/ui/button";
import type { Topic } from "@/shared/model/types";

type Props = {
  topic: Topic;
  disabled?: boolean;
  className?: string;
  iconOnly?: boolean;
};

export function TopicFeedbackButton({ topic, disabled, className, iconOnly }: Props) {
  const { openFeedback } = useFeedback();

  if (iconOnly) {
    return (
      <Button
        type="button"
        variant="ghost"
        size="icon"
        disabled={disabled}
        className={cn("text-muted-foreground", className)}
        aria-label={copy.feedbackTopicCta}
        onClick={() => openFeedback(topic.id)}
      >
        <CircleHelp />
      </Button>
    );
  }

  return (
    <Button
      type="button"
      variant="secondary"
      size="lg"
      disabled={disabled}
      className={cn("w-full font-normal", className)}
      onClick={() => openFeedback(topic.id)}
    >
      <CircleHelp data-icon="inline-start" />
      <span className="text-pretty">{copy.feedbackTopicCta}</span>
    </Button>
  );
}