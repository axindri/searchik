import type { FormEvent } from "react";
import { Bell, CalendarDays, Clock, Settings, Trash2, X } from "lucide-react";
import { AccordionSectionLabel } from "@/features/topics/components/AccordionSectionLabel";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/shared/ui/accordion";
import { Button } from "@/shared/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/shared/ui/card";
import {
  Field,
  FieldDescription,
  FieldGroup,
  FieldLabel,
  FieldSet,
} from "@/shared/ui/field";
import { Slider } from "@/shared/ui/slider";
import { Spinner } from "@/shared/ui/spinner";
import { Switch } from "@/shared/ui/switch";
import { Textarea } from "@/shared/ui/textarea";
import { ToggleGroup, ToggleGroupItem } from "@/shared/ui/toggle-group";
import {
  TOPIC_PROMPT_MAX_LENGTH,
  TOPIC_PROMPT_MIN_LENGTH,
} from "@/shared/config/constants";
import { copy } from "@/shared/config/copy";
import { TopicCategorySelect } from "@/features/topics/components/TopicCategorySelect";
import type { TopicCategoryTag } from "@/shared/config/topicCategories";
import {
  formatUnitValue,
  formatUnitValueShort,
  sliderBounds,
} from "@/shared/lib/interval";
import type { IntervalUnit } from "@/shared/model/types";
import { iconMonoClass } from "@/shared/ui/app-icon";
type Props = {
  prompt: string;
  unit: IntervalUnit;
  unitValue: number;
  withConclusions: boolean;
  withSources: boolean;
  withEmojis: boolean;
  categoryTag: TopicCategoryTag | null;
  busy: boolean;
  saving: boolean;
  onPromptChange: (value: string) => void;
  onClearPrompt: () => void;
  onCategoryChange: (tag: TopicCategoryTag | null) => void;
  onSwitchUnit: (unit: IntervalUnit) => void;
  onUnitValueChange: (value: number) => void;
  onWithConclusionsChange: (value: boolean) => void;
  onWithSourcesChange: (value: boolean) => void;
  onWithEmojisChange: (value: boolean) => void;
  onSubmit: (event: FormEvent) => void;
};

export function TopicCreateForm({
  prompt,
  unit,
  unitValue,
  withConclusions,
  withSources,
  withEmojis,
  categoryTag,
  busy,
  saving,
  onPromptChange,
  onClearPrompt,
  onCategoryChange,
  onSwitchUnit,
  onUnitValueChange,
  onWithConclusionsChange,
  onWithSourcesChange,
  onWithEmojisChange,
  onSubmit,
}: Props) {
  const bounds = sliderBounds(unit);

  return (
    <form onSubmit={onSubmit}>
      <Card>
        <CardHeader>
          <CardTitle className="text-base leading-snug">{copy.newThemeHeader}</CardTitle>
          <CardDescription>{copy.themeCreateHint}</CardDescription>
        </CardHeader>
        <CardContent>
          <FieldGroup>
            <Field className="gap-1.5">
              <FieldLabel htmlFor="topic-category">{copy.topicCategoryLabel}</FieldLabel>
              <div className="flex items-center gap-2">
                <TopicCategorySelect
                  id="topic-category"
                  value={categoryTag}
                  onChange={onCategoryChange}
                  placeholder={copy.topicCategoryPlaceholder}
                  emptyOptionLabel={copy.topicCategoryNone}
                  disabled={busy || saving}
                  className="min-w-0 flex-1"
                />
                <Button
                  type="button"
                  variant="outline"
                  size="icon-sm"
                  className="shrink-0"
                  disabled={!categoryTag || busy || saving}
                  aria-label={copy.clearCategory}
                  onClick={() => onCategoryChange(null)}
                >
                  <X />
                </Button>
              </div>
            </Field>

            <Field>
              <div className="flex items-center justify-between gap-2">
                <FieldLabel htmlFor="topic-prompt" className="mb-0 flex min-w-0 flex-1 items-center gap-2">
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
                  disabled={!prompt.trim() || busy || saving}
                  aria-label={copy.clearTheme}
                  onClick={onClearPrompt}
                >
                  <Trash2 data-icon="inline-start" />
                  {copy.clear}
                </Button>
              </div>
              <Textarea
                id="topic-prompt"
                placeholder={copy.themePlaceholder}
                value={prompt}
                onChange={(e) => onPromptChange(e.target.value)}
                minLength={TOPIC_PROMPT_MIN_LENGTH}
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
                  onValueChange={(value) => value && onSwitchUnit(value as IntervalUnit)}
                  variant="outline"
                  className="w-full"
                >
                  <ToggleGroupItem
                    value="hours"
                    className="flex-1 text-sm font-normal"
                    aria-label={copy.hours}
                  >
                    <Clock data-icon="inline-start" className={iconMonoClass} />
                    {copy.hours}
                  </ToggleGroupItem>
                  <ToggleGroupItem
                    value="days"
                    className="flex-1 text-sm font-normal"
                    aria-label={copy.days}
                  >
                    <CalendarDays data-icon="inline-start" className={iconMonoClass} />
                    {copy.days}
                  </ToggleGroupItem>
                </ToggleGroup>
                <div className="mt-1.5 flex items-center gap-1.5">
                  <span className="shrink-0 text-left text-sm leading-normal font-normal text-muted-foreground tabular-nums">
                    {formatUnitValueShort(unit, bounds.min)}
                  </span>
                  <Slider
                    className="min-w-0 flex-1"
                    min={bounds.min}
                    max={bounds.max}
                    step={bounds.step}
                    value={[unitValue]}
                    onValueChange={(values) =>
                      onUnitValueChange(values[0] ?? bounds.min)
                    }
                  />
                  <span className="shrink-0 text-right text-sm leading-normal font-normal text-muted-foreground tabular-nums">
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
                      <Switch
                        checked={withConclusions}
                        onCheckedChange={onWithConclusionsChange}
                      />
                    </Field>
                    <Field orientation="horizontal">
                      <div className="flex flex-1 flex-col gap-1">
                        <FieldLabel className="font-normal">{copy.withSources}</FieldLabel>
                        <FieldDescription>{copy.withSourcesHint}</FieldDescription>
                      </div>
                      <Switch checked={withSources} onCheckedChange={onWithSourcesChange} />
                    </Field>
                    <Field orientation="horizontal">
                      <div className="flex flex-1 flex-col gap-1">
                        <FieldLabel className="font-normal">{copy.withEmojis}</FieldLabel>
                        <FieldDescription>{copy.withEmojisHint}</FieldDescription>
                      </div>
                      <Switch checked={withEmojis} onCheckedChange={onWithEmojisChange} />
                    </Field>
                  </FieldGroup>
                </AccordionContent>
              </AccordionItem>
            </Accordion>
          </FieldGroup>
        </CardContent>
        <CardFooter>
          <Button type="submit" size="lg" className="w-full" disabled={busy || saving}>
            {saving ? <Spinner data-icon="inline-start" /> : <Bell data-icon="inline-start" />}
            {copy.watchTheme}
          </Button>
        </CardFooter>
      </Card>
    </form>
  );
}