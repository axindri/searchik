/** Keep category `tag` values in sync with backend `topics/constants.py`. */

export type TopicCategoryTag = "sport" | "politics" | "it" | "finance";

export type TopicTemplateDef = {
  id: string;
  label: string;
  prompt: string;
  intervalHours: number;
  withConclusions: boolean;
  withSources: boolean;
  withEmojis: boolean;
};

export type TopicCategoryDef = {
  tag: TopicCategoryTag;
  label: string;
  hashtag: string;
  templates: TopicTemplateDef[];
};

export const TOPIC_CATEGORIES: TopicCategoryDef[] = [
  {
    tag: "sport",
    label: "Спорт",
    hashtag: "Спорт",
    templates: [
      {
        id: "sport-national-team",
        label: "Сборная России по футболу",
        prompt: "Матчи, результаты и состав сборной России по футболу",
        intervalHours: 24,
        withConclusions: true,
        withSources: true,
        withEmojis: false,
      },
      {
        id: "sport-rpl",
        label: "РПЛ: трансферы и таблица",
        prompt: "Трансферы, результаты туров и таблица Российской Премьер-Лиги",
        intervalHours: 48,
        withConclusions: false,
        withSources: true,
        withEmojis: false,
      },
    ],
  },
  {
    tag: "politics",
    label: "Политика",
    hashtag: "Политика",
    templates: [
      {
        id: "politics-laws",
        label: "Законы Госдумы",
        prompt: "Новые законы и поправки, принятые Государственной думой РФ",
        intervalHours: 24,
        withConclusions: true,
        withSources: true,
        withEmojis: false,
      },
      {
        id: "politics-economy",
        label: "Экономика и регулирование",
        prompt: "Заявления правительства и ЦБ по экономике и регулированию",
        intervalHours: 12,
        withConclusions: true,
        withSources: true,
        withEmojis: false,
      },
    ],
  },
  {
    tag: "it",
    label: "IT",
    hashtag: "IT",
    templates: [
      {
        id: "it-ai",
        label: "ИИ и нейросети",
        prompt: "Релизы моделей, продукты и новости искусственного интеллекта",
        intervalHours: 24,
        withConclusions: true,
        withSources: true,
        withEmojis: false,
      },
      {
        id: "it-dev",
        label: "Open source и Python",
        prompt: "Крупные релизы Python, фреймворков и популярных open-source проектов",
        intervalHours: 48,
        withConclusions: false,
        withSources: true,
        withEmojis: false,
      },
    ],
  },
  {
    tag: "finance",
    label: "Финансы",
    hashtag: "Финансы",
    templates: [
      {
        id: "finance-fx",
        label: "Курс и ставка ЦБ",
        prompt: "Курс доллара и евро к рублю и решения Банка России по ключевой ставке",
        intervalHours: 24,
        withConclusions: true,
        withSources: true,
        withEmojis: false,
      },
      {
        id: "finance-moex",
        label: "Акции на Мосбирже",
        prompt: "Котировки и новости по акциям Сбербанка и Газпрома на Московской бирже",
        intervalHours: 24,
        withConclusions: false,
        withSources: true,
        withEmojis: false,
      },
    ],
  },
];

const categoryByTag = new Map(TOPIC_CATEGORIES.map((item) => [item.tag, item]));

export function topicCategoryByTag(tag: string | null | undefined): TopicCategoryDef | null {
  if (!tag) {
    return null;
  }
  return categoryByTag.get(tag as TopicCategoryTag) ?? null;
}

export function formatCategoryHashtag(tag: string | null | undefined): string | null {
  const category = topicCategoryByTag(tag);
  if (!category) {
    return null;
  }
  return `#${category.hashtag}`;
}