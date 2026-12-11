import type { ReactNode } from "react";
import { Button, Cell, List, Section } from "@telegram-apps/telegram-ui";
import { Icon28Chat } from "@telegram-apps/telegram-ui/dist/icons/28/chat";
import { Icon28Edit } from "@telegram-apps/telegram-ui/dist/icons/28/edit";
import { useNavigate } from "react-router-dom";
import { IconSearch } from "./icons";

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
      <Section header="Как это работает">
        <Cell
          before={
            <StepIcon delay={80}>
              <Icon28Edit />
            </StepIcon>
          }
          subtitle="Коротко опишите, за чем следить"
        >
          Задайте тему
        </Cell>
        <Cell
          before={
            <StepIcon delay={160}>
              <IconSearch size={28} />
            </StepIcon>
          }
          subtitle="По вашему расписанию"
        >
          Проверяем интернет
        </Cell>
        <Cell
          before={
            <StepIcon delay={240}>
              <Icon28Chat />
            </StepIcon>
          }
          subtitle="Только если появилось новое"
        >
          Присылаем вам
        </Cell>
        <div className="section-action">
          <Button size="l" stretched onClick={() => navigate("/themes")}>
            Начать следить
          </Button>
        </div>
      </Section>
    </List>
    </div>
  );
}
