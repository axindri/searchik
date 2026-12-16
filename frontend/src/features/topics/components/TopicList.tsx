import { Inbox } from "lucide-react";
import { TopicCard } from "@/features/topics/components/TopicCard";
import { Button } from "@/shared/ui/button";
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/shared/ui/empty";
import { Skeleton } from "@/shared/ui/skeleton";
import { copy } from "@/shared/config/copy";
import type { Topic } from "@/shared/model/types";
import type { TopicsTab } from "@/features/topics/hooks/useTopics";

type Props = {
  loading: boolean;
  topics: Topic[];
  nowMs: number;
  runningId: number | null;
  sendingId: number | null;
  onTabChange: (tab: TopicsTab) => void;
  onToggleActive: (topic: Topic) => void;
  onToggleConclusions: (topic: Topic) => void;
  onToggleSources: (topic: Topic) => void;
  onToggleEmojis: (topic: Topic) => void;
  onRunNow: (topic: Topic) => void;
  onSendSnapshot: (topic: Topic) => void;
  onRemove: (topic: Topic) => void;
  onEdit: (topic: Topic) => void;
};

export function TopicList({
  loading,
  topics,
  nowMs,
  runningId,
  sendingId,
  onTabChange,
  onToggleActive,
  onToggleConclusions,
  onToggleSources,
  onToggleEmojis,
  onRunNow,
  onSendSnapshot,
  onRemove,
  onEdit,
}: Props) {
  if (loading) {
    return (
      <div className="flex flex-col gap-4">
        <Skeleton className="h-48 w-full rounded-2xl" />
        <Skeleton className="h-48 w-full rounded-2xl" />
      </div>
    );
  }

  if (topics.length === 0) {
    return (
      <Empty className="border border-dashed">
        <EmptyHeader>
          <EmptyMedia variant="icon">
            <Inbox className="size-5" aria-hidden />
          </EmptyMedia>
          <EmptyTitle>{copy.emptyThemesHeader}</EmptyTitle>
          <EmptyDescription>{copy.onboardingTagline}</EmptyDescription>
        </EmptyHeader>
        <EmptyContent>
          <Button className="min-h-11 w-full max-w-xs" onClick={() => onTabChange("create")}>
            {copy.createThemeCta}
          </Button>
        </EmptyContent>
      </Empty>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      {topics.map((topic) => {
        const topicBusy = runningId === topic.id || sendingId === topic.id;
        return (
          <TopicCard
            key={topic.id}
            topic={topic}
            nowMs={nowMs}
            checking={runningId === topic.id}
            sending={sendingId === topic.id}
            topicBusy={topicBusy}
            onToggleActive={onToggleActive}
            onToggleConclusions={onToggleConclusions}
            onToggleSources={onToggleSources}
            onToggleEmojis={onToggleEmojis}
            onRunNow={onRunNow}
            onSendSnapshot={onSendSnapshot}
            onRemove={onRemove}
            onEdit={onEdit}
          />
        );
      })}
    </div>
  );
}