import { Button, Cell, List, Section } from "@telegram-apps/telegram-ui";
import { useNavigate } from "react-router-dom";

export function PromoPage() {
  const navigate = useNavigate();

  return (
    <List>
      <Section header="Как это работает">
        <Cell subtitle="Коротко опишите, за чем следить">Задайте тему</Cell>
        <Cell subtitle="По вашему расписанию">Проверяем интернет</Cell>
        <Cell subtitle="Только если появилось новое">Пишем в личку</Cell>
        <div className="section-action">
          <Button size="l" stretched onClick={() => navigate("/themes")}>
            Начать следить
          </Button>
        </div>
      </Section>
    </List>
  );
}
