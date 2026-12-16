import type { FormEvent } from "react";
import { Bell, CalendarDays, Clock, Settings } from "lucide-react";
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
import {
  TOPIC_CATEGORIES,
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
            <Field className="gap-2">
              <FieldLabel>{copy.topicCategoryLabel}</FieldLabel>
              <FieldDescription className="mb-0">{copy.topicCategoryHint}</FieldDescription>
              <ToggleGroup
                type="single"
                size="sm"
                value={categoryTag ?? ""}
                onValueChange={(value) =>
                  onCategoryChange(value ? (value as TopicCategoryTag) : null)
                }
                variant="outline"
                className="flex w-full flex-wrap gap-2"
              >
                {TOPIC_CATEGORIES.map((category) => (
                  <ToggleGroupItem
                    key={category.tag}
                    value={category.tag}
                    className="min-h-9 shrink-0 rounded-4xl px-3 text-sm font-normal"
                    aria-label={category.label}
                  >
                    #{category.hashtag}
                  </ToggleGroupItem>
                ))}
              </ToggleGroup>
            </Field>

            {activeCategory ? (
              <Field className="gap-2">
                <FieldLabel>{copy.topicTemplatesLabel}</FieldLabel>
                <div className="flex flex-col gap-2">
                  {activeCategory.templates.map((template) => (
                    <Button
                      key={template.id}
                      type="button"
                      variant="outline"
                      className={cn(
                        "h-auto min-h-11 w-full justify-start px-3 py-3 text-left whitespace-normal",
                        selectedTemplateId === template.id &&
                          "border-primary/50 bg-primary/10 ring-1 ring-primary/25",
                      )}
                      onClick={() => onApplyTemplate(template, activeCategory.tag)}
                    >
                      <span className="text-sm font-medium leading-snug">{template.label}</span>
                    </Button>
                  ))}
                </div>
              </Field>
            ) : null}

            <Field>
              <FieldLabel htmlFor="topic-prompt" className="flex flex-wrap items-center gap-2">
                {copy.themeFieldHeader}
                {categoryTag && activeCategory ? (
                  <Badge variant="outline" className="rounded-4xl font-normal">
                    #{activeCategory.hashtag}
                  </Badge>
                ) : null}
              </FieldLabel>
              <FieldDescription className="mb-1">
                {prompt.length}/{TOPIC_PROMPT_MAX_LENGTH}
              </FieldDescription>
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