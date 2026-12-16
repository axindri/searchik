import type { FormEvent } from "react";
import { Bell, CalendarDays, Clock, Settings, Trash2 } from "lucide-react";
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
import { TopicCategoryChips } from "@/features/topics/components/TopicCategoryChips";
import {
  topicCategoryChipClass,
  type TopicCategoryDef,
  type TopicCategoryTag,
  type TopicTemplateDef,
} from "@/shared/config/topicCategories";
import { cn } from "@/shared/lib/utils";
import { Badge } from "@/shared/ui/badge";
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
  activeCategory: TopicCategoryDef | null;
  selectedTemplateId: string | null;
  busy: boolean;
  saving: boolean;
  onPromptChange: (value: string) => void;
  onClearPrompt: () => void;
  onCategoryChange: (tag: TopicCategoryTag | null) => void;
  onApplyTemplate: (template: TopicTemplateDef, tag: TopicCategoryTag) => void;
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
  activeCategory,
  selectedTemplateId,
  busy,
  saving,
  onPromptChange,
  onClearPrompt,
  onCategoryChange,
  onApplyTemplate,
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
              <FieldLabel>{copy.topicCategoryLabel}</FieldLabel>
              <TopicCategoryChips value={categoryTag} onChange={onCategoryChange} />
            </Field>

            {activeCategory ? (
              <Field className="gap-1.5">
                <FieldLabel>{copy.topicTemplatesLabel}</FieldLabel>
                <div className="-mx-1 overflow-x-auto overscroll-x-contain pb-0.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                  <div className="flex w-max min-w-full flex-nowrap gap-2 px-1">
                    {activeCategory.templates.map((template) => (
                      <Button
                        key={template.id}
                        type="button"
                        variant="outline"
                        size="sm"
                        className={cn(
                          "h-auto max-w-[min(18rem,calc(100vw-2.5rem))] min-h-9 shrink-0 justify-start rounded-4xl px-3 py-2 text-left whitespace-normal",
                          selectedTemplateId === template.id &&
                            "border-primary/50 bg-primary/10 ring-1 ring-primary/25",
                        )}
                        onClick={() => onApplyTemplate(template, activeCategory.tag)}
                      >
                        <span className="text-sm font-normal leading-snug">{template.label}</span>
                      </Button>
                    ))}
                  </div>
                </div>
              </Field>
            ) : null}

            <Field>
              <div className="flex items-center justify-between gap-2">
                <FieldLabel
                  htmlFor="topic-prompt"
                  className="mb-0 flex min-w-0 flex-1 flex-wrap items-center gap-2"
                >
                  {copy.themeFieldHeader}
                  <span className="text-sm font-normal text-muted-foreground tabular-nums">
                    {prompt.length}/{TOPIC_PROMPT_MAX_LENGTH}
                  </span>
                  {categoryTag && activeCategory ? (
                    <Badge
                      variant="outline"
                      className={cn(
                        "inline-flex gap-1 rounded-4xl border font-normal",
                        topicCategoryChipClass(activeCategory.tag),
                      )}
                    >
                      <span aria-hidden>{activeCategory.emoji}</span>
                      <span>{activeCategory.label}</span>
                    </Badge>
                  ) : null}
                </FieldLabel>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  className="shrink-0 text-muted-foreground"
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