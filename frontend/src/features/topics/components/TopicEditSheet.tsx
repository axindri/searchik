import { useEffect, useState } from "react";
import { Bell, CalendarDays, Clock, Settings, Trash2, X } from "lucide-react";
import { AccordionSectionLabel } from "@/features/topics/components/AccordionSectionLabel";
import {
  TOPIC_PROMPT_MAX_LENGTH,
  TOPIC_PROMPT_MIN_LENGTH,
} from "@/shared/config/constants";
import { copy } from "@/shared/config/copy";
import { TopicCategorySelect } from "@/features/topics/components/TopicCategorySelect";
import {
  topicCategoryDefaultPrompt,
  type TopicCategoryTag,
} from "@/shared/config/topicCategories";
import { fromIntervalHours, formatUnitValue, formatUnitValueShort, sliderBounds, toIntervalHours } from "@/shared/lib/interval";
import type { IntervalUnit, Topic } from "@/shared/model/types";
import { iconMonoClass } from "@/shared/ui/app-icon";
import { Button } from "@/shared/ui/button";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/shared/ui/accordion";
import { Field, FieldDescription, FieldGroup, FieldLabel, FieldSet } from "@/shared/ui/field";
import { Sheet, SheetContent, SheetFooter, SheetHeader, SheetTitle } from "@/shared/ui/sheet";
import { Slider } from "@/shared/ui/slider";
import { Spinner } from "@/shared/ui/spinner";
import { Switch } from "@/shared/ui/switch";
import { Textarea } from "@/shared/ui/textarea";
import { ToggleGroup, ToggleGroupItem } from "@/shared/ui/toggle-group";

export type TopicEditDraft = {
  prompt: string;
  interval_hours: number;
  category_tag: TopicCategoryTag | null;
  with_conclusions: boolean;
  with_sources: boolean;
  with_emojis: boolean;
};

type Props = {
  topic: Topic | null;
  open: boolean;
  saving: boolean;
  onOpenChange: (open: boolean) => void;
  onSave: (topicId: number, draft: TopicEditDraft) => void;
};

export function TopicEditSheet({ topic, open, saving, onOpenChange, onSave }: Props) {
  const [prompt, setPrompt] = useState("");
  const [unit, setUnit] = useState<IntervalUnit>("hours");
  const [unitValue, setUnitValue] = useState(24);
  const [categoryTag, setCategoryTag] = useState<TopicCategoryTag | null>(null);
  const [withConclusions, setWithConclusions] = useState(false);
  const [withSources, setWithSources] = useState(false);
  const [withEmojis, setWithEmojis] = useState(false);

  useEffect(() => {
    if (!topic) {
      return;
    }
    const { unit: u, unitValue: v } = fromIntervalHours(topic.interval_hours);
    setPrompt(topic.prompt);
    setUnit(u);
    setUnitValue(v);
    setCategoryTag((topic.category_tag as TopicCategoryTag | null) ?? null);
    setWithConclusions(topic.with_conclusions);
    setWithSources(topic.with_sources);
    setWithEmojis(topic.with_emojis);
  }, [topic]);

  if (!topic) {
    return null;
  }

  const bounds = sliderBounds(unit);

  function onCategoryChange(next: TopicCategoryTag | null) {
    setCategoryTag(next);
    if (next && !prompt.trim()) {
      const draft = topicCategoryDefaultPrompt(next);
      if (draft) {
        setPrompt(draft);
      }
    }
  }

  function handleSave() {
    const trimmed = prompt.trim();
    if (trimmed.length < TOPIC_PROMPT_MIN_LENGTH) {
      return;
    }
    if (!topic) {
      return;
    }
    onSave(topic.id, {
      prompt: trimmed,
      interval_hours: toIntervalHours(unit, unitValue),
      category_tag: categoryTag,
      with_conclusions: withConclusions,
      with_sources: withSources,
      with_emojis: withEmojis,
    });
  }

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="bottom" className="max-h-[90vh] overflow-y-auto rounded-t-xl">
        <SheetHeader>
          <SheetTitle>{copy.editTopicTitle}</SheetTitle>
        </SheetHeader>

        <div className="flex flex-col gap-4 px-4 py-2">
          <FieldGroup>
            <Field className="gap-1.5">
              <FieldLabel htmlFor="edit-topic-category">{copy.topicCategoryLabel}</FieldLabel>
              <div className="flex items-center gap-2">
                <TopicCategorySelect
                  id="edit-topic-category"
                  value={categoryTag}
                  onChange={onCategoryChange}
                  placeholder={copy.topicCategoryPlaceholder}
                  emptyOptionLabel={copy.topicCategoryNone}
                  disabled={saving}
                  className="min-w-0 flex-1"
                />
                <Button
                  type="button"
                  variant="outline"
                  size="icon-sm"
                  className="shrink-0"
                  disabled={!categoryTag || saving}
                  aria-label={copy.clearCategory}
                  onClick={() => onCategoryChange(null)}
                >
                  <X />
                </Button>
              </div>
            </Field>

            <Field>
              <div className="flex items-center justify-between gap-2">
                <FieldLabel htmlFor="edit-topic-prompt" className="mb-0 flex min-w-0 flex-1 items-center gap-2">
                  {copy.themeFieldHeader}
                  <span className="text-sm font-normal text-muted-foreground tabular-nums">
                    {prompt.length}/{TOPIC_PROMPT_MAX_LENGTH}
                  </span>
                </FieldLabel>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className="shrink-0"
                  disabled={!prompt.trim() || saving}
                  aria-label={copy.clearTheme}
                  onClick={() => setPrompt("")}
                >
                  <Trash2 data-icon="inline-start" />
                  {copy.clear}
                </Button>
              </div>
              <Textarea
                id="edit-topic-prompt"
                placeholder={copy.themePlaceholder}
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                maxLength={TOPIC_PROMPT_MAX_LENGTH}
                rows={4}
                className="field-sizing-fixed max-h-52 min-h-32 resize-none overflow-y-auto"
              />
            </Field>

            <FieldSet>
              <Field className="gap-1.5">
                <FieldLabel>{copy.howOften}</FieldLabel>
                <FieldDescription className="mb-0">
                  {copy.intervalHint} {formatUnitValue(unit, unitValue)}
                </FieldDescription>
                <ToggleGroup
                  type="single"
                  size="sm"
                  value={unit}
                  onValueChange={(value) => value && setUnit(value as IntervalUnit)}
                  variant="outline"
                  className="w-full"
                >
                  <ToggleGroupItem value="hours" className="flex-1 text-sm font-normal">
                    <Clock data-icon="inline-start" className={iconMonoClass} />
                    {copy.hours}
                  </ToggleGroupItem>
                  <ToggleGroupItem value="days" className="flex-1 text-sm font-normal">
                    <CalendarDays data-icon="inline-start" className={iconMonoClass} />
                    {copy.days}
                  </ToggleGroupItem>
                </ToggleGroup>
                <div className="mt-1.5 flex items-center gap-1.5">
                  <span className="shrink-0 text-sm text-muted-foreground tabular-nums">
                    {formatUnitValueShort(unit, bounds.min)}
                  </span>
                  <Slider
                    className="min-w-0 flex-1"
                    min={bounds.min}
                    max={bounds.max}
                    step={bounds.step}
                    value={[unitValue]}
                    onValueChange={(values) => setUnitValue(values[0] ?? bounds.min)}
                  />
                  <span className="shrink-0 text-sm text-muted-foreground tabular-nums">
                    {formatUnitValueShort(unit, bounds.max)}
                  </span>
                </div>
              </Field>
            </FieldSet>

            <Accordion type="single" collapsible className="w-full">
              <AccordionItem value="advanced">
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
                      <Switch checked={withConclusions} onCheckedChange={setWithConclusions} />
                    </Field>
                    <Field orientation="horizontal">
                      <div className="flex flex-1 flex-col gap-1">
                        <FieldLabel className="font-normal">{copy.withSources}</FieldLabel>
                        <FieldDescription>{copy.withSourcesHint}</FieldDescription>
                      </div>
                      <Switch checked={withSources} onCheckedChange={setWithSources} />
                    </Field>
                    <Field orientation="horizontal">
                      <div className="flex flex-1 flex-col gap-1">
                        <FieldLabel className="font-normal">{copy.withEmojis}</FieldLabel>
                        <FieldDescription>{copy.withEmojisHint}</FieldDescription>
                      </div>
                      <Switch checked={withEmojis} onCheckedChange={setWithEmojis} />
                    </Field>
                  </FieldGroup>
                </AccordionContent>
              </AccordionItem>
            </Accordion>
          </FieldGroup>
        </div>

        <SheetFooter className="px-4 pb-6">
          <Button type="button" size="lg" className="w-full" disabled={saving} onClick={handleSave}>
            {saving ? <Spinner data-icon="inline-start" /> : <Bell data-icon="inline-start" />}
            {copy.editTopicSave}
          </Button>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}