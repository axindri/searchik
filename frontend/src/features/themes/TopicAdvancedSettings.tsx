import { useState } from "react";
import { Accordion, Cell, Switch } from "@telegram-apps/telegram-ui";
import { copy } from "../../copy";

type Props = {
  withConclusions: boolean;
  withSources: boolean;
  disabled?: boolean;
  onWithConclusionsChange: (value: boolean) => void;
  onWithSourcesChange: (value: boolean) => void;
};

export function TopicAdvancedSettings({
  withConclusions,
  withSources,
  disabled = false,
  onWithConclusionsChange,
  onWithSourcesChange,
}: Props) {
  const [expanded, setExpanded] = useState(false);

  return (
    <Accordion expanded={expanded} onChange={setExpanded}>
      <Accordion.Summary>{copy.advancedSettings}</Accordion.Summary>
      <Accordion.Content>
        <Cell
          subtitle={copy.withConclusionsHint}
          after={
            <Switch
              className="topic-switch"
              checked={withConclusions}
              disabled={disabled}
              onChange={() => onWithConclusionsChange(!withConclusions)}
            />
          }
        >
          {copy.withConclusions}
        </Cell>
        <Cell
          subtitle={copy.withSourcesHint}
          after={
            <Switch
              className="topic-switch"
              checked={withSources}
              disabled={disabled}
              onChange={() => onWithSourcesChange(!withSources)}
            />
          }
        >
          {copy.withSources}
        </Cell>
      </Accordion.Content>
    </Accordion>
  );
}
