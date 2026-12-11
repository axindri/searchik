import { Button, Text } from "@telegram-apps/telegram-ui";
import { useNavigate } from "react-router-dom";
import { BrandMark } from "./BrandMark";

const STEPS = [
  { n: "1", title: "Задайте тему", text: "Коротко — за чем следить" },
  { n: "2", title: "Поисковичок проверяет", text: "По вашему расписанию" },
  { n: "3", title: "Пишет в личку", text: "Только если появилось новое" },
] as const;

export function PromoPage() {
  const navigate = useNavigate();

  return (
    <div className="promo-page">
      <section className="promo-hero">
        <BrandMark size={64} className="promo-brand-mark" />
        <Text weight="2" className="promo-title">
          Привет, я Поисковичок
        </Text>
        <Text className="promo-lead">
          Слежу за темами в интернете и пишу вам, когда появляется что-то новое.
        </Text>
      </section>

      <section className="promo-steps">
        {STEPS.map((step) => (
          <div key={step.n} className="promo-step">
            <span className="promo-step-n">{step.n}</span>
            <div className="promo-step-copy">
              <Text weight="2">{step.title}</Text>
              <Text className="promo-step-text">{step.text}</Text>
            </div>
          </div>
        ))}
      </section>

      <div className="promo-actions">
        <Button size="l" stretched onClick={() => navigate("/themes")}>
          Начать следить
        </Button>
      </div>
    </div>
  );
}
