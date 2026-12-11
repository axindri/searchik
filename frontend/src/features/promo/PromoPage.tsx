import type { ReactNode } from "react";
import { Button, Cell, List, Section } from "@telegram-apps/telegram-ui";
import { useNavigate } from "react-router-dom";
import {
  IconChatColor,
  IconEditColor,
  IconSearchColor,
} from "../../components/icons";
import { copy } from "../../copy";

function StepIcon({ children, delay }: { children: ReactNode; delay: number }) {
  return (
    <span className="step-icon" style={{ animationDelay: `${delay}ms` }}>
      {children}
    </span>
  );
}

export function PromoPage() {
  const navigate = useNavigate();

  return (
    <div className="screen-enter">
      <List>
        <Section header={copy.promoHeader}>
          <Cell
            before={
              <StepIcon delay={80}>
                <IconEditColor />
              </StepIcon>
            }
            subtitle={copy.promoStepTopicHint}
          >
            {copy.promoStepTopic}
          </Cell>
          <Cell
            before={
              <StepIcon delay={160}>
                <IconSearchColor />
              </StepIcon>
            }
            subtitle={copy.promoStepSearchHint}
          >
            {copy.promoStepSearch}
          </Cell>
          <Cell
            before={
              <StepIcon delay={240}>
                <IconChatColor />
              </StepIcon>
            }
            subtitle={copy.promoStepNotifyHint}
          >
            {copy.promoStepNotify}
          </Cell>
          <div className="section-action">
            <Button size="l" stretched onClick={() => navigate("/themes")}>
              {copy.promoCta}
            </Button>
          </div>
        </Section>
      </List>
    </div>
  );
}
