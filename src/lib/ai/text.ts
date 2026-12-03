const STOPWORDS = new Set(
  "a an the and or but if then so of to in on at by for with from as is are was were be been being it its this that these those we you they he she i me my our your their them us will would should could can may might must do does did have has had not no yes also just very more most some any all each about into over than too only own same other such what which who whom when where why how there here up down out off again further once both few nor lot okay ok yeah let lets get got go going need needs think know make like want really one two three".split(
    " ",
  ),
);

export function splitSentences(text: string): Array<string> {
  return text
    .split(/\n+/u)
    .flatMap((line) => line.split(/(?<=[.!?])\s+/u))
    .map((s) => s.trim())
    .filter((s) => s.length > 3);
}

export interface SpeakerLine {
  speaker: string | null;
  text: string;
}

const SPEAKER_PATTERN = /^\[?([A-Z][a-zA-Z'’-]+(?: [A-Z][a-zA-Z'’-]+)?)\]?\s*[:–—-]\s+(.+)$/u;

export function splitSpeakerLines(text: string): Array<SpeakerLine> {
  const result: Array<SpeakerLine> = [];
  for (const rawLine of text.split(/\n+/u)) {
    const line = rawLine.trim();
    if (line.length === 0) {
      continue;
    }
    const match = SPEAKER_PATTERN.exec(line);
    const speaker = match?.[1] ?? null;
    const body = match?.[2] ?? line;
    for (const sentence of splitSentences(body)) {
      result.push({ speaker, text: sentence });
    }
  }
  return result;
}

export function topKeywords(text: string, count: number): Array<string> {
  const freq = new Map<string, number>();
  for (const word of text.toLowerCase().match(/[a-z][a-z'-]{2,}/gu) ?? []) {
    if (!STOPWORDS.has(word)) {
      freq.set(word, (freq.get(word) ?? 0) + 1);
    }
  }
  return [...freq.entries()]
    .toSorted((a, b) => b[1] - a[1])
    .slice(0, count)
    .map(([word]) => word);
}

export function scoreSentence(sentence: string, keywords: Array<string>): number {
  const lower = sentence.toLowerCase();
  return keywords.reduce(
    (score, k, index) => (lower.includes(k) ? score + (keywords.length - index) : score),
    0,
  );
}

/**
 * Top-scoring sentences, kept in their original order.
 *
 * @param sentences - Candidate sentences.
 * @param keywords - Ranked keywords.
 * @param count - How many to keep.
 * @returns The chosen sentences.
 */
export function pickKeySentences(
  sentences: Array<string>,
  keywords: Array<string>,
  count: number,
): Array<string> {
  const ranked = sentences
    .map((s, index) => ({ s, index, score: scoreSentence(s, keywords) }))
    .toSorted((a, b) => b.score - a.score)
    .slice(0, count)
    .toSorted((a, b) => a.index - b.index);
  return ranked.map((r) => r.s);
}

const DEADLINE_PATTERNS: Array<RegExp> = [
  /\b(?:by|before|until|due|on)\s+((?:next\s+|this\s+)?(?:monday|tuesday|wednesday|thursday|friday|saturday|sunday|week|month|quarter))\b/iu,
  /\b(?:by|before|due)\s+(?:the\s+)?(end of (?:the )?(?:day|week|month|quarter|year|sprint))\b/iu,
  /\b((?:jan|feb|mar|apr|may|jun|jul|aug|sep|sept|oct|nov|dec)[a-z]*\.?\s+\d{1,2}(?:st|nd|rd|th)?)\b/iu,
  /\b(\d{1,2}(?:st|nd|rd|th)?\s+(?:jan|feb|mar|apr|may|jun|jul|aug|sep|sept|oct|nov|dec)[a-z]*)\b/iu,
  /\b(\d{1,2}[/.-]\d{1,2}(?:[/.-]\d{2,4})?)\b/u,
  /\b(tomorrow|today|tonight|eod|asap|next week|next month|this week|end of week)\b/iu,
  /\b(?:in|within)\s+(\d+\s+(?:days?|weeks?|months?))\b/iu,
  /\b(q[1-4](?:\s+\d{4})?)\b/iu,
];

export function findDeadline(sentence: string): string | null {
  for (const pattern of DEADLINE_PATTERNS) {
    const match = pattern.exec(sentence);
    const value = match?.[1];
    if (value !== undefined) {
      return capitalize(value);
    }
  }
  return null;
}

export function capitalize(value: string): string {
  return value.length === 0 ? value : value.charAt(0).toUpperCase() + value.slice(1);
}

export function truncate(value: string, max: number): string {
  return value.length <= max ? value : `${value.slice(0, max - 1).trimEnd()}…`;
}

export function bullets(items: Array<string>): string {
  return items.map((item) => `- ${item}`).join("\n");
}

export function listNames(names: Array<string>): string {
  if (names.length <= 1) {
    return names.join("");
  }
  return `${names.slice(0, -1).join(", ")} and ${names.at(-1) ?? ""}`;
}
