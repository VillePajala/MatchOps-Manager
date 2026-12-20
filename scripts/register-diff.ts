/**
 * Lists tournaments in a saved Palloliitto register snapshot that are not in data/tournaments/.
 * Usage: npx tsx scripts/register-diff.ts data/research/register-<date>.json
 * The snapshot is the `competitions` list the public page tulospalvelu.palloliitto.fi/tournaments loads
 * (save it from a headless browser, see RESEARCH_RUN.md). A match is the same start date ±1 day (Palloliitto is
 * often a day off) or a date inside our date range, plus the same town, a shared name/organiser word or venue word.
 */
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";

type Comp = {
  competition_name: string;
  competition_start_date: string | null;
  competition_end_date: string | null;
  competition_city_name?: string | null;
  organiser_name?: string | null;
  competition_location_name?: string | null;
};

const STOP = new Set(["turnaus", "cup", "jalkapallo", "futsal", "pojat", "tytöt", "juniorit", "seura"]);
const words = (s: string | null | undefined) =>
  new Set((s ?? "").toLowerCase().match(/[a-zåäö0-9]{3,}/g)?.filter((w) => !STOP.has(w) && !/^20\d\d$/.test(w)) ?? []);
const shares = (a: Set<string>, b: Set<string>) => [...a].some((w) => b.has(w));
const day = (s: string) => Date.parse(s) / 86_400_000;
// Not open junior tournaments: national-team matches, Palloliitto's own events, adult series.
const SKIP = /maaottelu|SPL |pelaajakehitys|miehet|naiset|aikuis|veteraan|puulaaki|harjoitusottelu/i;

const file = process.argv[2];
if (!file) throw new Error("usage: register-diff.ts <snapshot.json>");
const raw = JSON.parse(readFileSync(file, "utf8"));
const comps: Comp[] = raw.competitions ?? raw;

const dir = "data/tournaments";
const ours = readdirSync(dir).flatMap((f) => {
  const t = JSON.parse(readFileSync(join(dir, f), "utf8"));
  return t.editions.map((e: { start_date: string | null; end_date: string | null }) => ({
    id: t.id as string,
    city: (t.city ?? "").toLowerCase(),
    words: new Set([...words(t.name), ...words(t.organizer?.name)]),
    venues: words((t.venues ?? []).join(" ")),
    start: e.start_date,
    end: e.end_date,
  }));
});

const today = new Date().toISOString().slice(0, 10);
const missing = comps.filter((c) => {
  const start = c.competition_start_date;
  const end = c.competition_end_date ?? start;
  if (!start || !end || end < today) return false;
  const name = c.competition_name && c.competition_name !== "-" ? c.competition_name : (c.organiser_name ?? "");
  if (SKIP.test(name)) return false;
  const w = new Set([...words(name), ...words(c.organiser_name)]);
  const loc = words(c.competition_location_name);
  return !ours.some((o) => {
    if (!o.start) return false;
    const near = Math.abs(day(o.start) - day(start)) <= 1 || (o.end && day(o.start) - 1 <= day(start) && day(start) <= day(o.end) + 1);
    return near && (o.city === (c.competition_city_name ?? "").toLowerCase() || shares(w, o.words) || shares(loc, o.venues));
  });
});

for (const c of missing) {
  const name = c.competition_name && c.competition_name !== "-" ? c.competition_name : "(no name)";
  console.log([c.competition_start_date, name, c.competition_city_name ?? "", c.organiser_name ?? "", c.competition_location_name ?? ""].join(" | "));
}
console.error(`${missing.length} upcoming register tournaments not in data/tournaments/ (of ${comps.length} in the snapshot)`);
