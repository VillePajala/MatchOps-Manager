import { z } from "zod";
import type { Edition, Tournament } from "./schema";

/**
 * Change log ("Muutokset"): every import of research writes what really changed to
 * data/changes/<YYYY-MM-DD>.json. The site shows a weekly summary on the front page
 * and the full list on /muutokset.
 */

/** Edition fields a team manager cares about, with Finnish labels. Source-only refreshes are not changes. */
export const CHANGE_FIELDS = {
  start_date: "Alkaa",
  end_date: "Päättyy",
  registration_opens: "Ilmo alkaa",
  registration_deadline: "Ilmo päättyy",
  registration_url: "Ilmolinkki",
  status: "Tila",
  fee_text: "Hinta",
  categories_text: "Sarjat",
  packages_text: "Majoitus ja ruokailut",
  official_url: "Turnauksen sivut",
} as const satisfies Partial<Record<keyof Edition, string>>;

export type ChangeField = keyof typeof CHANGE_FIELDS;

const value = z.union([z.string(), z.number(), z.null()]);

export const ChangeSchema = z.object({
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  id: z.string(),
  name: z.string(),
  /** new = tournament first seen; new_edition = next year announced; updated = fields changed. */
  kind: z.enum(["new", "new_edition", "updated"]),
  year: z.number().int().nullable(),
  fields: z.array(z.object({ field: z.enum(Object.keys(CHANGE_FIELDS) as [ChangeField, ...ChangeField[]]), old: value, new: value })).default([]),
});
export type Change = z.infer<typeof ChangeSchema>;

/** What changed between the stored tournament and the merged one (null = nothing). */
export function diffTournament(before: Tournament | null, after: Tournament, date: string): Change[] {
  if (!before) {
    const latest = after.editions.at(-1);
    return [{ date, id: after.id, name: after.name, kind: "new", year: latest?.year ?? null, fields: [] }];
  }
  const out: Change[] = [];
  const prev = new Map(before.editions.map((e) => [e.year, e]));
  for (const e of after.editions) {
    const p = prev.get(e.year);
    if (!p) {
      if (e.status !== "finished") out.push({ date, id: after.id, name: after.name, kind: "new_edition", year: e.year, fields: [] });
      continue;
    }
    const fields = (Object.keys(CHANGE_FIELDS) as ChangeField[])
      .filter((k) => (p[k] ?? null) !== (e[k] ?? null))
      .map((k) => ({ field: k, old: p[k] ?? null, new: e[k] ?? null }));
    if (fields.length) out.push({ date, id: after.id, name: after.name, kind: "updated", year: e.year, fields });
  }
  return out;
}

/** Groups shown in the summary and on /muutokset, in display order. */
export const GROUPS = {
  new: "Uudet turnaukset",
  registration: "Ilmoittautuminen",
  dates: "Päivämäärät",
  cancelled: "Peruttu tai täynnä",
  other: "Muut päivitykset",
} as const;
export type Group = keyof typeof GROUPS;

export function groupOf(c: Change): Group {
  if (c.kind !== "updated") return "new";
  const f = new Set(c.fields.map((x) => x.field));
  if (c.fields.some((x) => x.field === "status" && (x.new === "cancelled" || x.new === "full"))) return "cancelled";
  if (f.has("registration_opens") || f.has("registration_deadline") || f.has("registration_url") || f.has("status")) return "registration";
  if (f.has("start_date") || f.has("end_date")) return "dates";
  return "other";
}

/** Short Finnish summary parts, e.g. ["3 uutta", "5 ilmo", "2 päivämäärää"]. */
export function summarize(changes: Change[]): { group: Group; count: number; label: string }[] {
  const counts = new Map<Group, number>();
  for (const c of changes) counts.set(groupOf(c), (counts.get(groupOf(c)) ?? 0) + 1);
  const label: Record<Group, (n: number) => string> = {
    new: (n) => `${n} ${n === 1 ? "uusi" : "uutta"}`,
    registration: (n) => `${n} ilmo`,
    dates: (n) => `${n} ${n === 1 ? "päivämäärä" : "päivämäärää"}`,
    cancelled: (n) => `${n} peruttu/täynnä`,
    other: (n) => `${n} muuta`,
  };
  return (Object.keys(GROUPS) as Group[]).filter((g) => counts.get(g)).map((g) => ({ group: g, count: counts.get(g)!, label: label[g](counts.get(g)!) }));
}

const STATUS_FI: Record<string, string> = {
  announced: "julkaistu",
  registration_open: "ilmo auki",
  registration_closed: "ilmo suljettu",
  full: "täynnä",
  cancelled: "peruttu",
  finished: "pelattu",
  unknown: "ei tietoa",
};

/** A changed value as Finnish text: dates as 30.4.2027, statuses translated, links as "linkki". */
export function formatValue(field: ChangeField, v: string | number | null): string {
  if (v === null || v === "") return "–";
  if (field === "status") return STATUS_FI[String(v)] ?? String(v);
  if (field.endsWith("_url")) return "linkki";
  const s = String(v);
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s);
  return m ? `${Number(m[3])}.${Number(m[2])}.${m[1]}` : s;
}

/** Monday (YYYY-MM-DD) of the ISO week of a date, and the ISO week number. */
export function weekOf(iso: string): { monday: string; week: number } {
  const d = new Date(iso + "T12:00:00Z");
  const day = (d.getUTCDay() + 6) % 7;
  const monday = new Date(d);
  monday.setUTCDate(d.getUTCDate() - day);
  const thursday = new Date(monday);
  thursday.setUTCDate(monday.getUTCDate() + 3);
  const jan1 = new Date(Date.UTC(thursday.getUTCFullYear(), 0, 1));
  const week = Math.floor((thursday.getTime() - jan1.getTime()) / 86_400_000 / 7) + 1;
  return { monday: monday.toISOString().slice(0, 10), week };
}
