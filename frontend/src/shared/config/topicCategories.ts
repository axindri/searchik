/** Keep category `tag` values in sync with backend `topics/constants.py`. */

export type TopicCategoryTag =
  | "sport"
  | "politics"
  | "it"
  | "finance"
  | "travel"
  | "food"
  | "music"
  | "cinema"
  | "health"
  | "education"
  | "business"
  | "science"
  | "games"
  | "auto";

export type TopicCategoryDef = {
  tag: TopicCategoryTag;
  label: string;
  emoji: string;
  hashtag: string;
  /** Default topic text inserted when the user picks this category. */
  defaultPrompt: string;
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
  travel:
    "border-cyan-500/35 bg-cyan-500/12 text-cyan-950 dark:text-cyan-50 data-[state=on]:border-cyan-600/55 data-[state=on]:bg-cyan-500/28 data-[state=on]:shadow-sm",
  food:
    "border-orange-500/35 bg-orange-500/12 text-orange-950 dark:text-orange-50 data-[state=on]:border-orange-600/55 data-[state=on]:bg-orange-500/28 data-[state=on]:shadow-sm",
  music:
    "border-pink-500/35 bg-pink-500/12 text-pink-950 dark:text-pink-50 data-[state=on]:border-pink-600/55 data-[state=on]:bg-pink-500/28 data-[state=on]:shadow-sm",
  cinema:
    "border-indigo-500/35 bg-indigo-500/12 text-indigo-950 dark:text-indigo-50 data-[state=on]:border-indigo-600/55 data-[state=on]:bg-indigo-500/28 data-[state=on]:shadow-sm",
  health:
    "border-rose-500/35 bg-rose-500/12 text-rose-950 dark:text-rose-50 data-[state=on]:border-rose-600/55 data-[state=on]:bg-rose-500/28 data-[state=on]:shadow-sm",
  education:
    "border-teal-500/35 bg-teal-500/12 text-teal-950 dark:text-teal-50 data-[state=on]:border-teal-600/55 data-[state=on]:bg-teal-500/28 data-[state=on]:shadow-sm",
  business:
    "border-slate-500/35 bg-slate-500/12 text-slate-950 dark:text-slate-50 data-[state=on]:border-slate-600/55 data-[state=on]:bg-slate-500/28 data-[state=on]:shadow-sm",
  science:
    "border-lime-600/35 bg-lime-500/12 text-lime-950 dark:text-lime-50 data-[state=on]:border-lime-600/55 data-[state=on]:bg-lime-500/28 data-[state=on]:shadow-sm",
  games:
    "border-fuchsia-500/35 bg-fuchsia-500/12 text-fuchsia-950 dark:text-fuchsia-50 data-[state=on]:border-fuchsia-600/55 data-[state=on]:bg-fuchsia-500/28 data-[state=on]:shadow-sm",
  auto:
    "border-zinc-500/35 bg-zinc-500/12 text-zinc-950 dark:text-zinc-50 data-[state=on]:border-zinc-600/55 data-[state=on]:bg-zinc-500/28 data-[state=on]:shadow-sm",
};

export const TOPIC_CATEGORIES: TopicCategoryDef[] = [
  {
    tag: "sport",
    label: "Спорт",
    emoji: "⚽",
    hashtag: "Спорт",
    defaultPrompt: "Результаты и голы последних матчей Российской Премьер-Лиги",
  },
  {
    tag: "politics",
    label: "Политика",
    emoji: "🏛️",
    hashtag: "Политика",
    defaultPrompt: "Законы и поправки, принятые Государственной думой РФ",
  },
  {
    tag: "it",
    label: "IT",
    emoji: "💻",
    hashtag: "IT",
    defaultPrompt: "Релизы нейросетей и крупные новости искусственного интеллекта",
  },
  {
    tag: "finance",
    label: "Финансы",
    emoji: "💰",
    hashtag: "Финансы",
    defaultPrompt: "Курс доллара к рублю и решения Банка России по ключевой ставке",
  },
  {
    tag: "travel",
    label: "Путешествия",
    emoji: "✈️",
    hashtag: "Путешествия",
    defaultPrompt: "Новые правила въезда и популярные направления для туристов из России",
  },
  {
    tag: "food",
    label: "Еда",
    emoji: "🍳",
    hashtag: "Еда",
    defaultPrompt: "Цены на продукты и заметные новости ритейла в России",
  },
  {
    tag: "music",
    label: "Музыка",
    emoji: "🎵",
    hashtag: "Музыка",
    defaultPrompt: "Новые синглы российских исполнителей и анонсы концертов",
  },
  {
    tag: "cinema",
    label: "Кино",
    emoji: "🎬",
    hashtag: "Кино",
    defaultPrompt: "Премьеры фильмов в российском прокате и новинки Kinopoisk и Okko",
  },
  {
    tag: "health",
    label: "Здоровье",
    emoji: "🩺",
    hashtag: "Здоровье",
    defaultPrompt: "Новости Минздрава и предупреждения Роспотребнадзора",
  },
  {
    tag: "education",
    label: "Образование",
    emoji: "📚",
    hashtag: "Образование",
    defaultPrompt: "Изменения в ЕГЭ и правила поступления в вузы России",
  },
  {
    tag: "business",
    label: "Бизнес",
    emoji: "💼",
    hashtag: "Бизнес",
    defaultPrompt: "Раунды инвестиций и новости российских стартапов",
  },
  {
    tag: "science",
    label: "Наука",
    emoji: "🔬",
    hashtag: "Наука",
    defaultPrompt: "Запуски ракет и миссии Роскосмоса",
  },
  {
    tag: "games",
    label: "Игры",
    emoji: "🎮",
    hashtag: "Игры",
    defaultPrompt: "Крупные релизы игр и результаты турниров по CS2 и Dota 2",
  },
  {
    tag: "auto",
    label: "Авто",
    emoji: "🚗",
    hashtag: "Авто",
    defaultPrompt: "Цены на бензин по регионам и новинки авторынка в России",
  },
];

const categoryByTag = new Map(TOPIC_CATEGORIES.map((item) => [item.tag, item]));

export function topicCategoryByTag(tag: string | null | undefined): TopicCategoryDef | null {
  if (!tag) {
    return null;
  }
  return categoryByTag.get(tag as TopicCategoryTag) ?? null;
}

export function topicCategoryDefaultPrompt(tag: string | null | undefined): string | null {
  const category = topicCategoryByTag(tag);
  return category?.defaultPrompt ?? null;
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