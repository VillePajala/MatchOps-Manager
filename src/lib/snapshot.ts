import type { Edition } from "./schema";

/** Fields a JoJo cares about; used to detect "changed since you last looked". */
export const WATCHED_FIELDS = {
  start_date: "päivämäärät",
  end_date: "päivämäärät",
  registration_opens: "ilmoittautumisen alku",
  registration_deadline: "ilmoittautumisen takaraja",
  status: "tila",
  fee_text: "hinta",
  categories_text: "sarjat",
  registration_url: "ilmoittautumislinkki",
  packages_text: "majoitus ja ruokailut",
} as const satisfies Partial<Record<keyof Edition, string>>;

export type Snapshot = { year: number } & Partial<Record<keyof typeof WATCHED_FIELDS, unknown>>;

export function snapshotOf(e: Edition): Snapshot {
  const s: Snapshot = { year: e.year };
  for (const k of Object.keys(WATCHED_FIELDS) as (keyof typeof WATCHED_FIELDS)[]) s[k] = e[k] ?? null;
  return s;
}

/** Finnish labels of fields that differ (deduplicated). A new edition year counts as "uusi vuosi". */
export function changedLabels(seen: Snapshot | undefined, e: Edition): string[] {
  if (!seen) return [];
  if (seen.year !== e.year) return ["uusi vuosi"];
  const out = new Set<string>();
  for (const [k, label] of Object.entries(WATCHED_FIELDS)) {
    if (JSON.stringify(seen[k as keyof Snapshot] ?? null) !== JSON.stringify(e[k as keyof Edition] ?? null)) out.add(label);
  }
  return [...out];
}
