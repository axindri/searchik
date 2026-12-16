import { Newspaper, Pencil, RefreshCw, Send, Settings, Trash2 } from "lucide-react";
import { useEffect, useState } from "react";
import { TopicFeedbackButton } from "@/features/feedback/TopicFeedbackButton";
import { AccordionSectionLabel } from "@/features/topics/components/AccordionSectionLabel";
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
  CardHeader,
  CardTitle,
} from "@/shared/ui/card";
import {
  Field,
  FieldDescription,
  FieldGroup,
  FieldLabel,
} from "@/shared/ui/field";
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
import { formatIntervalHours } from "@/shared/lib/interval";
import { topicPromptPreview } from "@/shared/lib/topicPrompt";
import { getTopicProgress } from "@/shared/lib/topicProgress";
import type { Topic } from "@/shared/model/types";

type Props = {
  topic: Topic;
  nowMs: number;
  checking: boolean;
  sending: boolean;
  topicBusy: boolean;
  onToggleActive: (topic: Topic) => void;
  onToggleConclusions: (topic: Topic) => void;
  onToggleSources: (topic: Topic) => void;
  onToggleEmojis: (topic: Topic) => void;
  onRunNow: (topic: Topic) => void;
  onSendSnapshot: (topic: Topic) => void;
  onRemove: (topic: Topic) => void;
  onEdit: (topic: Topic) => void;
};

export function TopicCard({
  topic,
  nowMs,
  checking,
  sending,
  topicBusy,
  onToggleActive,
  onToggleConclusions,
  onToggleSources,
  onToggleEmojis,
  onRunNow,
  onSendSnapshot,
  onRemove,
  onEdit,
}: Props) {
  const [accordion, setAccordion] = useState<string>("");
  const progress = getTopicProgress(topic, nowMs);
  const answer = topic.last_snapshot?.trim() ?? "";
  const answerContentKey = checking
    ? "checking"
    : `answer-${answer.length}-${answer.slice(0, 48)}`;
  const { preview: promptPreview, isLong: promptIsLong } = topicPromptPreview(topic.prompt);
  const categoryLabel = formatCategoryDisplay(topic.category_tag);

  useEffect(() => {
    if (checking) {
      setAccordion("answer");
    }
  }, [checking]);

  return (
    <Card>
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
            <p className="text-base leading-snug font-medium break-words">{promptPreview}</p>
          ) : (
            <CardTitle className="text-base leading-snug break-words">{topic.prompt}</CardTitle>
          )}
          <CardDescription className="line-clamp-1">
            {formatIntervalHours(topic.interval_hours)} · {progress.nextLabel}
          </CardDescription>
          {promptIsLong ? (
            <Accordion type="single" collapsible className="mt-2 w-full">
              <AccordionItem value="prompt-full" className="border-0">
                <AccordionTrigger className="text-sm font-normal leading-snug py-1.5 hover:no-underline">
                  {copy.topicPromptFull}
                </AccordionTrigger>
                <AccordionContent className="pb-0">
                  <p className="text-base leading-relaxed break-words">{topic.prompt}</p>
                </AccordionContent>
              </AccordionItem>
            </Accordion>
          ) : null}
        </div>
        <Switch
          size="md"
          className="mt-0.5"
          checked={topic.is_active}
          onCheckedChange={() => onToggleActive(topic)}
          aria-label={copy.watching}
        />
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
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
            <AccordionTrigger className="text-base leading-snug font-medium">
              <AccordionSectionLabel icon={Newspaper}>{copy.latestAnswer}</AccordionSectionLabel>
            </AccordionTrigger>
            <AccordionContent dynamic>
              <div
                key={answerContentKey}
                className="flex flex-col gap-3"
                aria-busy={checking}
              >
                {checking ? (
                  <div
                    className="flex h-12 items-center justify-center"
                    role="status"
                    aria-label={copy.checkingBusy}
                  >
                    <Spinner className="size-5" />
                  </div>
                ) : answer ? (
                  <TopicAnswer text={answer} withSources={topic.with_sources} />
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

          <AccordionItem value="settings">
            <AccordionTrigger className="text-base leading-snug font-medium">
              <AccordionSectionLabel icon={Settings}>
                {copy.advancedSettings}
              </AccordionSectionLabel>
            </AccordionTrigger>
            <AccordionContent>
              <FieldGroup className="gap-4">
                <Field orientation="horizontal">
                  <div className="flex flex-1 flex-col gap-1">
                    <FieldLabel className="font-normal">{copy.withConclusions}</FieldLabel>
                    <FieldDescription>{copy.withConclusionsHint}</FieldDescription>
                  </div>
                  <Switch
                    checked={topic.with_conclusions}
                    disabled={topicBusy}
                    onCheckedChange={() => onToggleConclusions(topic)}
                  />
                </Field>
                <Field orientation="horizontal">
                  <div className="flex flex-1 flex-col gap-1">
                    <FieldLabel className="font-normal">{copy.withSources}</FieldLabel>
                    <FieldDescription>{copy.withSourcesHint}</FieldDescription>
                  </div>
                  <Switch
                    checked={topic.with_sources}
                    disabled={topicBusy}
                    onCheckedChange={() => onToggleSources(topic)}
                  />
                </Field>
                <Field orientation="horizontal">
                  <div className="flex flex-1 flex-col gap-1">
                    <FieldLabel className="font-normal">{copy.withEmojis}</FieldLabel>
                    <FieldDescription>{copy.withEmojisHint}</FieldDescription>
                  </div>
                  <Switch
                    checked={topic.with_emojis}
                    disabled={topicBusy}
                    onCheckedChange={() => onToggleEmojis(topic)}
                  />
                </Field>
              </FieldGroup>
            </AccordionContent>
          </AccordionItem>
        </Accordion>

        <div className="flex flex-col gap-2">
          <Button
            size="lg"
            disabled={topicBusy}
            className="w-full"
            onClick={() => onRunNow(topic)}
          >
            {checking ? <Spinner data-icon="inline-start" /> : <RefreshCw data-icon="inline-start" />}
            {checking ? copy.checkingBusy : copy.check}
          </Button>

          <TopicFeedbackButton topic={topic} disabled={topicBusy} />

          <Button
            variant="secondary"
            size="lg"
            className="w-full"
            disabled={topicBusy}
            onClick={() => onEdit(topic)}
          >
            <Pencil data-icon="inline-start" />
            {copy.editTopic}
          </Button>

          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button variant="destructive" size="lg" className="w-full" disabled={topicBusy}>
                <Trash2 data-icon="inline-start" />
                {copy.delete}
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>{copy.deleteConfirmTitle}</AlertDialogTitle>
                <AlertDialogDescription>{copy.deleteConfirmBody}</AlertDialogDescription>
              </AlertDialogHeader>
              <p className="text-center text-sm font-medium break-words">{topic.prompt}</p>
              <AlertDialogFooter>
                <AlertDialogCancel>{copy.cancel}</AlertDialogCancel>
                <AlertDialogAction
                  variant="destructive"
                  onClick={() => onRemove(topic)}
                >
                  {copy.deleteConfirmAction}
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </div>
      </CardContent>
    </Card>
  );
}