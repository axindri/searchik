import { sanitizeSourceUrl } from "@/shared/lib/sourceUrl";

export type SnapshotItem = {
  fact: string;
  date: string | null;
  conclusion: string | null;
  sourceLabel: string | null;
  sourceUrl: string | null;
};

export type ParsedSnapshot = {
  items: SnapshotItem[];
  plain: string | null;
};

const BULLET_PREFIX_RE = /^(?:•|\*(?!\*)|[+\-–—]|\d+[.)])\s+/;
const DATE_BRACKET_RE = /^\[([^\]]+)\]\s*/;
const SOURCE_RE = /\s+[—\-–]\s*источник\s*:\s*(.+)$/i;
const URL_RE = /https?:\/\/[^\s<>\]]+/i;
const CONCLUSION_RE = /(?:^|[.!?]\s+|;\s+)Вывод:\s*(.+)$/i;
const LEDE_AFTER_TITLE_RE = /^(.+?)\.\s+(\S.{29,})$/s;
const INLINE_BOLD_RE = /\*\*(.+?)\*\*/g;

function stripInlineBold(text: string): string {
  let out = text;
  for (let i = 0; i < 8; i += 1) {
    const next = out.replace(INLINE_BOLD_RE, "$1");
    if (next === out) {
      break;
    }
    out = next;
  }
  return out.replace(/\*\*/g, "");
}
const SNAPSHOT_DATE_RE = /^(\d{1,2})\.(\d{1,2})\.(\d{2}|\d{4})$/;

function parseItemDate(value: string | null): number | null {
  if (!value?.trim()) {
    return null;
  }
  const match = value.trim().match(SNAPSHOT_DATE_RE);
  if (!match) {
    return null;
  }
  const day = Number(match[1]);
  const month = Number(match[2]);
  let year = Number(match[3]);
  if (match[3].length === 2) {
    year += year >= 70 ? 1900 : 2000;
  }
  const ts = Date.UTC(year, month - 1, day);
  if (Number.isNaN(ts)) {
    return null;
  }
  return ts;
}

function sortItemsByDateDesc(items: SnapshotItem[]): SnapshotItem[] {
  return items
    .map((item, index) => ({ item, index }))
    .sort((a, b) => {
      const aDate = parseItemDate(a.item.date);
      const bDate = parseItemDate(b.item.date);
      const aRank = aDate === null ? 1 : 0;
      const bRank = bDate === null ? 1 : 0;
      if (aRank !== bRank) {
        return aRank - bRank;
      }
      if (aDate !== null && bDate !== null && aDate !== bDate) {
        return bDate - aDate;
      }
      return a.index - b.index;
    })
    .map(({ item }) => item);
}

function splitFactLede(fact: string): { fact: string; lede: string | null } {
  const text = fact.trim();
  if (!text) {
    return { fact: "", lede: null };
  }
  const match = text.match(LEDE_AFTER_TITLE_RE);
  if (!match) {
    return { fact: text, lede: null };
  }
  const head = match[1]?.trim() ?? "";
  const tail = match[2]?.trim() ?? "";
  if (head && tail) {
    return { fact: head, lede: tail };
  }
  return { fact: text, lede: null };
}

export function splitConclusion(fact: string): {
  fact: string;
  conclusion: string | null;
} {
  const text = fact.trim();
  if (!text) {
    return { fact: "", conclusion: null };
  }
  const match = text.match(CONCLUSION_RE);
  if (!match || match.index === undefined) {
    return { fact: text, conclusion: null };
  }
  const rawConclusion = match[1]?.trim() || null;
  return {
    fact: text.slice(0, match.index).replace(/[ .;:]+$/, ""),
    conclusion: rawConclusion ? stripInlineBold(rawConclusion) : null,
  };
}

export function parseSnapshot(text: string): ParsedSnapshot {
  const raw = text.trim();
  if (!raw) {
    return { items: [], plain: "" };
  }

  const lowered = raw.toLowerCase();
  if (lowered.includes("недоступна") || lowered.startsWith("нового не найдено")) {
    return { items: [], plain: raw };
  }

  const items: SnapshotItem[] = [];
  for (const original of raw.split("\n")) {
    let line = original.trim();
    if (!line) {
      continue;
    }
    line = line.replace(BULLET_PREFIX_RE, "");

    let date: string | null = null;
    const dateMatch = line.match(DATE_BRACKET_RE);
    if (dateMatch) {
      date = dateMatch[1]?.trim() || null;
      line = line.slice(dateMatch[0].length).trim();
    }

    let fact = line;
    let sourceLabel: string | null = null;
    let sourceUrl: string | null = null;
    const sourceMatch = line.match(SOURCE_RE);
    if (sourceMatch && sourceMatch.index !== undefined) {
      fact = line.slice(0, sourceMatch.index).trim();
      const source = sourceMatch[1]?.trim() ?? "";
      const urlMatch = source.match(URL_RE);
      if (urlMatch && urlMatch.index !== undefined) {
        sourceUrl = sanitizeSourceUrl(urlMatch[0]);
        sourceLabel = source.slice(0, urlMatch.index).trim() || null;
      } else {
        sourceLabel = source || null;
      }
    } else {
      const urlMatch = line.match(URL_RE);
      if (urlMatch && urlMatch.index !== undefined) {
        fact = line.slice(0, urlMatch.index).trim().replace(/[—\-–\s]+$/, "");
        sourceUrl = sanitizeSourceUrl(urlMatch[0]);
      }
    }

    if (!fact && !sourceUrl && !sourceLabel) {
      continue;
    }

    const factText = fact || sourceLabel || sourceUrl || "";
    const split = splitConclusion(factText);
    let headline = split.fact || factText;
    let conclusion = split.conclusion;
    if (!conclusion && headline) {
      const lede = splitFactLede(headline);
      headline = lede.fact || headline;
      conclusion = lede.lede;
    }
    items.push({
      fact: headline,
      date,
      conclusion,
      sourceLabel,
      sourceUrl,
    });
  }

  if (items.length === 0) {
    return { items: [], plain: raw };
  }
  return { items: sortItemsByDateDesc(items), plain: null };
}
