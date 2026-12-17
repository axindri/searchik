import { Newspaper, Pencil, RefreshCw, Send, Trash2 } from "lucide-react";
import { memo, useCallback, useEffect, useState } from "react";
import { AccordionSectionLabel } from "@/features/topics/components/AccordionSectionLabel";
import { useTopicSearchPoll } from "@/features/topics/hooks/useTopicSearchPoll";
import { TopicAnswer } from "@/features/topics/components/TopicAnswer";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/shared/ui/accordion";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/shared/ui/alert-dialog";
import { Button } from "@/shared/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/shared/ui/card";
import { Field, FieldLabel } from "@/shared/ui/field";
import { Progress } from "@/shared/ui/progress";
import { Spinner } from "@/shared/ui/spinner";
import { Switch } from "@/shared/ui/switch";
import { copy } from "@/shared/config/copy";
import {
  formatCategoryDisplay,
  topicCategoryChipClass,
} from "@/shared/config/topicCategories";
import { cn } from "@/shared/lib/utils";
import { Badge } from "@/shared/ui/badge";
import { formatMoscowDateTime } from "@/shared/lib/datetime";
import { formatIntervalHours } from "@/shared/lib/interval";
import { topicPromptEllipsis, topicPromptPreview } from "@/shared/lib/topicPrompt";
import { getTopicProgress } from "@/shared/lib/topicProgress";
import {
  isTopicSearchBusy,
  isTopicSearchFailed,
  topicSearchBusyLabel,
} from "@/shared/lib/topicSearch";
import type { Topic } from "@/shared/model/types";

type Props = {
  topic: Topic;
  initData: string;
  onTopicPatch: (topic: Topic) => void;
  nowMs: number;
  checking: boolean;
  sending: boolean;
  topicBusy: boolean;
  onToggleActive: (topic: Topic) => void;
  onRunNow: (topic: Topic) => void;
  onSendSnapshot: (topic: Topic) => void;
  onRemove: (topic: Topic) => void;
  onEdit: (topic: Topic) => void;
  canRunNow?: boolean;
};

function topicCardPropsEqual(prev: Props, next: Props): boolean {
  if (prev.nowMs !== next.nowMs) {
    return false;
  }
  if (prev.checking !== next.checking || prev.sending !== next.sending) {
    return false;
  }
  if (prev.topicBusy !== next.topicBusy || prev.canRunNow !== next.canRunNow) {
    return false;
  }
  if (prev.initData !== next.initData) {
    return false;
  }
  const a = prev.topic;
  const b = next.topic;
  return (
    a.id === b.id &&
    a.prompt === b.prompt &&
    a.category_tag === b.category_tag &&
    a.interval_hours === b.interval_hours &&
    a.is_active === b.is_active &&
    a.with_sources === b.with_sources &&
    a.search_status === b.search_status &&
    a.search_error === b.search_error &&
    a.last_snapshot === b.last_snapshot &&
    a.last_run_at === b.last_run_at &&
    a.next_run_at === b.next_run_at
  );
}

function TopicCardInner({
  topic,
  initData,
  onTopicPatch,
  nowMs,
  checking,
  sending,
  topicBusy,
  onToggleActive,
  onRunNow,
  onSendSnapshot,
  onRemove,
  onEdit,
  canRunNow = false,
}: Props) {
  const handleTopicPatch = useCallback(
    (updated: Topic) => {
      onTopicPatch(updated);
    },
    [onTopicPatch],
  );

  useTopicSearchPoll({ topic, initData, onUpdated: handleTopicPatch });
  const [accordion, setAccordion] = useState<string>("");
  const progress = getTopicProgress(topic, nowMs);
  const searchBusy = isTopicSearchBusy(topic);
  const searchFailed = isTopicSearchFailed(topic);
  const busyLabel = topicSearchBusyLabel(topic);
  const answer = topic.last_snapshot?.trim() ?? "";
  const answerUpdatedAt = formatMoscowDateTime(topic.last_run_at);
  const showBusy = checking || searchBusy;
  const answerContentKey = showBusy
    ? "checking"
    : `answer-${answer.length}-${answer.slice(0, 48)}`;
  const { isLong: promptIsLong } = topicPromptPreview(topic.prompt);
  const categoryLabel = formatCategoryDisplay(topic.category_tag);

  useEffect(() => {
    if (showBusy) {
      setAccordion("answer");
    }
  }, [showBusy]);

  return (
    <Card className="gap-2">
      <CardHeader className="flex flex-row items-start justify-between gap-3 space-y-0">
        <div className="min-w-0 flex-1">
          {categoryLabel ? (
            <Badge
              variant="outline"
              className={cn(
                "mb-2 gap-1 rounded-4xl border font-normal",
                topicCategoryChipClass(topic.category_tag),
              )}
            >
              {categoryLabel}
            </Badge>
          ) : null}
          {promptIsLong ? (
            <Accordion type="single" collapsible className="w-full">
              <AccordionItem value="prompt" className="border-0">
                <AccordionTrigger className="text-base leading-snug font-medium py-0 hover:no-underline">
                  <span className="min-w-0 flex-1 text-left">
                    <span className="break-words group-aria-expanded/accordion-trigger:hidden">
                      {topicPromptEllipsis(topic.prompt)}
                    </span>
                    <span className="hidden break-words group-aria-expanded/accordion-trigger:inline">
                      {topic.prompt}
                    </span>
                  </span>
                </AccordionTrigger>
                <AccordionContent className="sr-only pb-0" />
              </AccordionItem>
            </Accordion>
          ) : (
            <CardTitle className="text-base leading-snug break-words">{topic.prompt}</CardTitle>
          )}
          <CardDescription className="line-clamp-1">
            {formatIntervalHours(topic.interval_hours)} · {progress.nextLabel}
          </CardDescription>
        </div>
        <Switch
          size="md"
          className="mt-0.5 shrink-0"
          checked={topic.is_active}
          onCheckedChange={() => onToggleActive(topic)}
          aria-label={copy.watching}
        />
      </CardHeader>
      <CardContent className="flex flex-col gap-2">
        <Field>
          <FieldLabel className="sr-only">Прогресс до следующей проверки</FieldLabel>
          <Progress value={progress.value} />
        </Field>

        <Accordion
          type="single"
          collapsible
          value={accordion}
          onValueChange={setAccordion}
          className="w-full"
        >
          <AccordionItem value="answer">
            <AccordionTrigger className="pb-1 text-base leading-snug font-medium">
              <AccordionSectionLabel icon={Newspaper}>{copy.latestAnswer}</AccordionSectionLabel>
            </AccordionTrigger>
            {answer && answerUpdatedAt ? (
              <p className="topic-card-answer-at m-0 text-xs tabular-nums text-muted-foreground">
                {answerUpdatedAt}
              </p>
            ) : null}
            <AccordionContent dynamic className={answer && answerUpdatedAt ? "mt-0" : undefined}>
              <div
                key={answerContentKey}
                className="flex flex-col gap-3"
                aria-busy={showBusy}
              >
                {showBusy ? (
                  <div
                    className="flex flex-col items-center justify-center gap-2 py-2"
                    role="status"
                    aria-label={searchBusy ? busyLabel : copy.checkingBusy}
                  >
                    <Spinner className="size-5" />
                    {searchBusy ? (
                      <p className="text-sm text-muted-foreground text-center">
                        {busyLabel}
                      </p>
                    ) : null}
                  </div>
                ) : answer ? (
                  <TopicAnswer text={answer} withSources={topic.with_sources} />
                ) : searchFailed ? (
                  <div className="flex flex-col gap-2">
                    <p className="text-sm text-destructive">
                      {topic.search_error?.trim() || copy.topicSearchFailed}
                    </p>
                    <p className="text-sm text-muted-foreground">{copy.topicSearchFailedHint}</p>
                  </div>
                ) : (
                  <p className="text-sm text-muted-foreground">{copy.noAnswerYet}</p>
                )}
                {answer && !checking ? (
                  <Button
                    variant="secondary"
                    className="w-full"
                    disabled={topicBusy}
                    onClick={() => onSendSnapshot(topic)}
                  >
                    <Send data-icon="inline-start" />
                    {sending ? copy.sendingBusy : copy.sendToChat}
                  </Button>
                ) : null}
              </div>
            </AccordionContent>
          </AccordionItem>
        </Accordion>
      </CardContent>

      <CardFooter className="justify-between gap-2">
        <div className="flex min-w-0 flex-1 flex-wrap items-center gap-2">
          {canRunNow ? (
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="shrink-0"
              disabled={topicBusy}
              onClick={() => onRunNow(topic)}
            >
              {checking ? <Spinner data-icon="inline-start" /> : <RefreshCw data-icon="inline-start" />}
              {checking ? copy.checkingBusy : copy.checkShort}
            </Button>
          ) : null}
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="shrink-0"
            disabled={topicBusy}
            onClick={() => onEdit(topic)}
          >
            <Pencil data-icon="inline-start" />
            {copy.edit}
          </Button>
        </div>
        <AlertDialog>
          <AlertDialogTrigger asChild>
            <Button
              type="button"
              variant="destructive"
              size="sm"
              className="shrink-0"
              disabled={topicBusy}
            >
              <Trash2 data-icon="inline-start" />
              {copy.deleteConfirmAction}
            </Button>
          </AlertDialogTrigger>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>{copy.deleteConfirmTitle}</AlertDialogTitle>
              <AlertDialogDescription>{copy.deleteConfirmBody}</AlertDialogDescription>
            </AlertDialogHeader>
            <p className="text-center text-sm font-medium break-words" title={topic.prompt}>
              {topicPromptEllipsis(topic.prompt)}
            </p>
            <AlertDialogFooter>
              <AlertDialogCancel>{copy.cancel}</AlertDialogCancel>
              <AlertDialogAction variant="destructive" onClick={() => onRemove(topic)}>
                {copy.deleteConfirmAction}
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </CardFooter>
    </Card>
  );
}

export const TopicCard = memo(TopicCardInner, topicCardPropsEqual);