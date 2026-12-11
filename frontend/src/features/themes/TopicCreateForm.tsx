import type { FormEvent } from "react";
import {
  Button,
  Cell,
  List,
  Section,
  SegmentedControl,
  Slider,
  Text,
  Textarea,
} from "@telegram-apps/telegram-ui";
import { IconBellColor } from "../../components/icons";
import { copy } from "../../copy";
import { formatUnitValue, sliderBounds } from "../../lib/interval";
import type { IntervalUnit } from "../../types";
import { TopicAdvancedSettings } from "./TopicAdvancedSettings";

type Props = {
  prompt: string;
  unit: IntervalUnit;
  unitValue: number;
  withConclusions: boolean;
  withSources: boolean;
  busy: boolean;
  saving: boolean;
  onPromptChange: (value: string) => void;
  onSwitchUnit: (unit: IntervalUnit) => void;
  onUnitValueChange: (value: number) => void;
  onWithConclusionsChange: (value: boolean) => void;
  onWithSourcesChange: (value: boolean) => void;
  onSubmit: (event: FormEvent) => void;
};

export function TopicCreateForm({
  prompt,
  unit,
  unitValue,
  withConclusions,
  withSources,
  busy,
  saving,
  onPromptChange,
  onSwitchUnit,
  onUnitValueChange,
  onWithConclusionsChange,
  onWithSourcesChange,
  onSubmit,
}: Props) {
  const bounds = sliderBounds(unit);

  return (
    <form onSubmit={onSubmit}>
      <List>
        <Section header={copy.newThemeHeader}>
          <Textarea
            header={copy.themeFieldHeader}
            placeholder={copy.themePlaceholder}
            value={prompt}
            onChange={(event) => onPromptChange(event.target.value)}
            rows={4}
          />
          <Cell subtitle={`${copy.intervalHint} ${formatUnitValue(unit, unitValue)}`}>
            {copy.howOften}
          </Cell>
          <div className="kit-pad">
            <SegmentedControl>
              <SegmentedControl.Item
                type="button"
                selected={unit === "hours"}
                onClick={() => onSwitchUnit("hours")}
              >
                {copy.hours}
              </SegmentedControl.Item>
              <SegmentedControl.Item
                type="button"
                selected={unit === "days"}
                onClick={() => onSwitchUnit("days")}
              >
                {copy.days}
              </SegmentedControl.Item>
            </SegmentedControl>
          </div>
          <div className="kit-pad">
            <Slider
              min={bounds.min}
              max={bounds.max}
              step={bounds.step}
              value={unitValue}
              onChange={(value) => onUnitValueChange(value)}
              before={<Text>{unit === "hours" ? "1ч" : "1д"}</Text>}
              after={<Text>{unit === "hours" ? "24ч" : "30д"}</Text>}
            />
          </div>
          <TopicAdvancedSettings
            withConclusions={withConclusions}
            withSources={withSources}
            onWithConclusionsChange={onWithConclusionsChange}
            onWithSourcesChange={onWithSourcesChange}
          />
          <div className="section-action">
            <Button
              type="submit"
              size="l"
              stretched
              loading={saving}
              disabled={busy}
              before={<IconBellColor className="action-icon" />}
            >
              {copy.watchTheme}
            </Button>
          </div>
        </Section>
      </List>
    </form>
  );
}
