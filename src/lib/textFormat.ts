/**
 * Turns long free-text fields (categories_text, fee_text, notes…) into readable pieces:
 * "Otsikko: 21.11. P2017 5v5; 28.11. P2018 5v5. Useimmat täynnä." →
 *   heading "Otsikko", items [{date "21.11.", text "P2017 5v5"}, …], footer "Useimmat täynnä."
 * Rules the research runs follow are in data/research/SCHEMA.md ("Text fields").
 */
export type TextItem = { date: string | null; label: string | null; text: string };
export type FormattedText = { heading: string | null; items: TextItem[]; footer: string | null };

const DATE = /^(\d{1,2}\.(?:\d{1,2}\.)?(?:–\d{1,2}\.(?:\d{1,2}\.)?)?)\s+(.+)$/;
const LABEL = /^([^:;]{2,40}):\s+(.+)$/;

export function formatText(text: string): FormattedText {
  let parts = text.split(/;\s+|\n+/).map((p) => p.trim()).filter(Boolean);
  // Older data without "; ": split a long text into sentences ("…B15H. Tytöt G7–G18: …").
  if (parts.length < 2 && text.length > 160) parts = text.split(/(?<=\.)\s+(?=[A-ZÅÄÖ][a-zåäö])/).map((p) => p.trim().replace(/\.$/, "")).filter(Boolean);
  if (parts.length < 2) return { heading: null, items: [{ date: null, label: null, text: text.trim() }], footer: null };

  let heading: string | null = null;
  // "Heading: first item" — a heading that introduces the whole list.
  const first = LABEL.exec(parts[0]);
  if (first && DATE.test(first[2])) {
    heading = first[1];
    parts[0] = first[2];
  }
  // "last item. Closing sentence." — split the closing sentence off as a footer.
  let footer: string | null = null;
  const last = parts[parts.length - 1];
  // A sentence starts with a capital followed by lowercase ("Useimmat…"), unlike "P2013" or "T2012".
  // The dot of a date ("31.1. Pajamäen…") is not a sentence end.
  const cut = [...last.matchAll(/\.\s+(?=[A-ZÅÄÖ][a-zåäö])/g)].filter((m) => !/(^|\s)\d{1,2}\.\d{0,2}$/.test(last.slice(0, m.index))).at(-1);
  if (cut?.index !== undefined && cut.index > 0) {
    parts[parts.length - 1] = last.slice(0, cut.index);
    footer = last.slice(cut.index + cut[0].length);
  }

  const items = parts.map((p): TextItem => {
    const d = DATE.exec(p);
    if (d) return { date: d[1], label: null, text: d[2] };
    const l = LABEL.exec(p);
    return l ? { date: null, label: l[1], text: l[2] } : { date: null, label: null, text: p };
  });
  return { heading, items, footer };
}

/** Mechanical cleanup applied on import: line breaks and bullets → "; ", tidy whitespace and separators. */
export function normalizeText(text: string): string {
  return text
    .replace(/<[^>]+>/g, " ")
    .replace(/\r?\n+\s*(?:[•\-*–]\s+)?/g, "; ")
    .replace(/^\s*[•\-*]\s+/, "")
    .replace(/\s*•\s*/g, "; ")
    .replace(/[ \t\u00a0]+/g, " ")
    .replace(/\s*;\s*/g, "; ")
    .replace(/(?:;\s*){2,}/g, "; ")
    .replace(/^[;\s]+|[;\s]+$/g, "")
    .trim();
}

/** A source link as "example.fi › page": host without www, plus the last path segment. */
export function sourceLabel(url: string): string {
  try {
    const u = new URL(url);
    const path = u.pathname.replace(/\/$/, "");
    return u.hostname.replace(/^www\./, "") + (path && path !== "/" ? ` › ${decodeURIComponent(path.split("/").filter(Boolean).at(-1) ?? "")}` : "");
  } catch {
    return url;
  }
}
