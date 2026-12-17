import { Newspaper, Pencil, RefreshCw, Trash2 } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { adminFetchTopic } from "@/shared/api/client";
import { AccordionSectionLabel } from "@/features/topics/components/AccordionSectionLabel";
import { TopicAnswer } from "@/features/topics/components/TopicAnswer";
import { useTopicSearchPoll } from "@/features/topics/hooks/useTopicSearchPoll";
import { adminTopicToTopic, mergeAdminTopic } from "@/features/admin/adminTopic";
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
import { Badge } from "@/shared/ui/badge";
import { Button } from "@/shared/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
} from "@/shared/ui/card";
import { Field, FieldLabel } from "@/shared/ui/field";
import { Progress } from "@/shared/ui/progress";
import { Spinner } from "@/shared/ui/spinner";
import { Switch } from "@/shared/ui/switch";
import { copy } from "@/shared/config/copy";
import { formatMoscowDateTime } from "@/shared/lib/datetime";
import { formatIntervalHours } from "@/shared/lib/interval";
import { displayNameFromParts } from "@/shared/lib/userDisplay";
import { topicPromptEllipsis, topicPromptPreview } from "@/shared/lib/topicPrompt";
import { getTopicProgress } from "@/shared/lib/topicProgress";
import {
  isTopicSearchBusy,
  isTopicSearchFailed,
  topicSearchBusyLabel,
} from "@/shared/lib/topicSearch";
import type { AdminTopic, Topic } from "@/shared/model/types";

type Props = {
  topic: AdminTopic;
  initData: string;
  nowMs: number;
  checking: boolean;
  onTopicPatch: (topic: AdminTopic) => void;
  onToggleActive: (topic: AdminTopic) => void;
  onRunNow: (topic: AdminTopic) => void;
  onRemove: (topic: AdminTopic) => void;
  onEdit: (topic: AdminTopic) => void;
};

export function AdminTopicCard({
  topic,
  initData,
  nowMs,
  checking,
  onTopicPatch,
  onToggleActive,
  onRunNow,
  onRemove,
  onEdit,
}: Props) {
  const asTopic = adminTopicToTopic(topic);
  const topicBusy = checking || isTopicSearchBusy(asTopic);

  const loadTopic = useCallback(
    async (topicId: number, data?: string) => {
      const fresh = await adminFetchTopic(topicId, data);
      return adminTopicToTopic(fresh);
    },
    [],
  );

  const handlePatch = useCallback(
    (patch: Topic) => {
      onTopicPatch(mergeAdminTopic(topic, patch));
    },
    [onTopicPatch, topic],
  );

  useTopicSearchPoll({
    topic: asTopic,
    initData,
    onUpdated: handlePatch,
    loadTopic,
  });

  const [accordion, setAccordion] = useState<string>("");
  const progress = getTopicProgress(asTopic, nowMs);
  const searchBusy = isTopicSearchBusy(asTopic);
  const searchFailed = isTopicSearchFailed(asTopic);
  const busyLabel = topicSearchBusyLabel(asTopic);
  const answer = asTopic.last_snapshot?.trim() ?? "";
  const answerUpdatedAt = formatMoscowDateTime(asTopic.last_run_at);
  const showBusy = checking || searchBusy;
  const answerContentKey = showBusy
    ? "checking"
    : `answer-${answer.length}-${answer.slice(0, 48)}`;
  const { isLong: promptIsLong } = topicPromptPreview(asTopic.prompt);
  const ownerLabel = displayNameFromParts({
    telegram_id: topic.user_telegram_id,
    username: topic.user_username,
    first_name: topic.user_first_name,
    last_name: topic.user_last_name,
  });

  useEffect(() => {
    if (showBusy) {
      setAccordion("answer");
    }
  }, [showBusy]);

  return (
    <Card className="gap-2">
      <CardHeader className="flex flex-row items-start justify-between gap-3 space-y-0">
        <div className="min-w-0 flex-1">
          <Badge variant="outline" className="mb-2 max-w-full font-normal">
            <span className="truncate">{ownerLabel}</span>
          </Badge>
          {promptIsLong ? (
            <Accordion type="single" collapsible className="w-full">
              <AccordionItem value="prompt" className="border-0">
                <AccordionTrigger className="py-0 text-base leading-snug font-medium hover:no-underline">
                  <span className="min-w-0 flex-1 text-left">
                    <span className="break-words group-aria-expanded/accordion-trigger:hidden">
                      {topicPromptEllipsis(asTopic.prompt)}
                    </span>
                    <span className="hidden break-words group-aria-expanded/accordion-trigger:inline">
                      {asTopic.prompt}
                    </span>
                  </span>
                </AccordionTrigger>
                <AccordionContent className="sr-only pb-0" />
              </AccordionItem>
            </Accordion>
          ) : (
            <p className="text-base leading-snug font-medium break-words">{asTopic.prompt}</p>
          )}
          <CardDescription className="line-clamp-1">
            {formatIntervalHours(asTopic.interval_hours)} · {progress.nextLabel}
          </CardDescription>
        </div>
        <Switch
          size="md"
          className="mt-0.5 shrink-0"
          checked={asTopic.is_active}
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
                      <p className="text-center text-sm text-muted-foreground">{busyLabel}</p>
                    ) : null}
                  </div>
                ) : answer ? (
                  <TopicAnswer text={answer} withSources={asTopic.with_sources} />
                ) : searchFailed ? (
                  <div className="flex flex-col gap-2">
                    <p className="text-sm text-destructive">
                      {asTopic.search_error?.trim() || copy.topicSearchFailed}
                    </p>
                    <p className="text-sm text-muted-foreground">{copy.topicSearchFailedHint}</p>
                  </div>
                ) : (
                  <p className="text-sm text-muted-foreground">{copy.noAnswerYet}</p>
                )}
              </div>
            </AccordionContent>
          </AccordionItem>
        </Accordion>
      </CardContent>

      <CardFooter className="justify-between gap-2">
        <div className="flex min-w-0 flex-1 flex-wrap items-center gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="shrink-0"
            disabled={topicBusy}
            onClick={() => onRunNow(topic)}
          >
            {checking ? <Spinner data-icon="inline-start" /> : <RefreshCw data-icon="inline-start" />}
            {checking ? copy.checkingBusy : copy.adminRunNow}
          </Button>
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
            <Button type="button" variant="destructive" size="sm" className="shrink-0" disabled={topicBusy}>
              <Trash2 data-icon="inline-start" />
              {copy.deleteConfirmAction}
            </Button>
          </AlertDialogTrigger>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>{copy.adminDeleteTopicTitle}</AlertDialogTitle>
              <AlertDialogDescription>{copy.deleteConfirmBody}</AlertDialogDescription>
            </AlertDialogHeader>
            <p className="text-center text-sm font-medium break-words" title={asTopic.prompt}>
              {topicPromptEllipsis(asTopic.prompt)}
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