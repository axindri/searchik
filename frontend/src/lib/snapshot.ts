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
  return {
    fact: text.slice(0, match.index).replace(/[ .;:]+$/, ""),
    conclusion: match[1]?.trim() || null,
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
        sourceUrl = urlMatch[0].replace(/[.,);]+$/, "");
        sourceLabel = source.slice(0, urlMatch.index).trim() || null;
      } else {
        sourceLabel = source || null;
      }
    } else {
      const urlMatch = line.match(URL_RE);
      if (urlMatch && urlMatch.index !== undefined) {
        fact = line.slice(0, urlMatch.index).trim().replace(/[—\-–\s]+$/, "");
        sourceUrl = urlMatch[0].replace(/[.,);]+$/, "");
      }
    }

    if (!fact && !sourceUrl && !sourceLabel) {
      continue;
    }

    const factText = fact || sourceLabel || sourceUrl || "";
    const split = splitConclusion(factText);
    items.push({
      fact: split.fact || factText,
      date,
      conclusion: split.conclusion,
      sourceLabel,
      sourceUrl,
    });
  }

  if (items.length === 0) {
    return { items: [], plain: raw };
  }
  return { items, plain: null };
}
