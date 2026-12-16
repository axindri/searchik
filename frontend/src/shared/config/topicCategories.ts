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
  emoji: string;
  hashtag: string;
  templates: TopicTemplateDef[];
};

/** Per-category chip colors (category accents, not brand primary). */
export const TOPIC_CATEGORY_CHIP_CLASS: Record<TopicCategoryTag, string> = {
  sport:
    "border-emerald-500/35 bg-emerald-500/12 text-emerald-950 dark:text-emerald-50 data-[state=on]:border-emerald-600/55 data-[state=on]:bg-emerald-500/28 data-[state=on]:shadow-sm",
  politics:
    "border-sky-500/35 bg-sky-500/12 text-sky-950 dark:text-sky-50 data-[state=on]:border-sky-600/55 data-[state=on]:bg-sky-500/28 data-[state=on]:shadow-sm",
  it: "border-violet-500/35 bg-violet-500/12 text-violet-950 dark:text-violet-50 data-[state=on]:border-violet-600/55 data-[state=on]:bg-violet-500/28 data-[state=on]:shadow-sm",
  finance:
    "border-amber-500/40 bg-amber-500/14 text-amber-950 dark:text-amber-50 data-[state=on]:border-amber-600/55 data-[state=on]:bg-amber-500/30 data-[state=on]:shadow-sm",
};

export const TOPIC_CATEGORIES: TopicCategoryDef[] = [
  {
    tag: "sport",
    label: "Спорт",
    emoji: "⚽",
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
    emoji: "🏛️",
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
    emoji: "💻",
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
    emoji: "💰",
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

export function formatCategoryDisplay(tag: string | null | undefined): string | null {
  const category = topicCategoryByTag(tag);
  if (!category) {
    return null;
  }
  return `${category.emoji} ${category.label}`;
}

export function topicCategoryChipClass(
  tag: string | null | undefined,
): string | undefined {
  if (!tag) {
    return undefined;
  }
  return TOPIC_CATEGORY_CHIP_CLASS[tag as TopicCategoryTag];
}