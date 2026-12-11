import { Button, Text } from "@telegram-apps/telegram-ui";
import { useNavigate } from "react-router-dom";
import { PromoArrow, PromoHeroArt, PromoStepNotifyArt, PromoStepTopicArt, PromoStepWatchArt } from "./promoArt";

const STEPS = [
  {
    title: "Задайте тему",
    text: "Коротко опишите, за чем следить",
    Art: PromoStepTopicArt,
  },
  {
    title: "Searchik проверяет",
    text: "По вашему расписанию смотрит обновления",
    Art: PromoStepWatchArt,
  },
  {
    title: "Приходит сигнал",
    text: "Пишем только если появилось новое",
    Art: PromoStepNotifyArt,
  },
] as const;

export function PromoPage() {
  const navigate = useNavigate();

  return (
    <div className="promo-page">
      <div className="promo-hero">
        <PromoHeroArt className="promo-hero-art" />
        <Text weight="2" className="promo-title">
          Searchik
        </Text>
        <Text className="promo-lead">Следит за темами в интернете и пишет, когда появилось что-то новое.</Text>
      </div>

      <div className="promo-flow">
        {STEPS.map((step, index) => {
          const Art = step.Art;
          return (
            <div key={step.title} className="promo-flow-item">
              {index > 0 ? <PromoArrow className="promo-flow-arrow" /> : null}
              <div className="promo-flow-card">
                <Art className="promo-flow-art" />
                <div className="promo-flow-copy">
                  <Text weight="2" className="promo-flow-title">
                    {step.title}
                  </Text>
                  <Text className="promo-flow-text">{step.text}</Text>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <div className="promo-actions">
        <Button size="l" stretched onClick={() => navigate("/themes")}>
          Задать тему
        </Button>
      </div>
    </div>
  );
}
