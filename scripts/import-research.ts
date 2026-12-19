/**
 * Merges research batch files (data/research/batch-*.json, format in
 * data/research/SCHEMA.md) into data/tournaments/<id>.json.
 *
 * - New tournaments are created; existing ones keep their history.
 * - An edition from research replaces the same year's edition field by field,
 *   but a null from research never erases a known value.
 * - The string "__null__" clears a field (used when verification finds a value wrong).
 * - past_editions_seen become historical editions if we don't have that year.
 * - Every real change (new tournament, new edition, changed field) is appended to
 *   data/changes/<today>.json, which the site's "Muutokset" page shows.
 * Usage: npx tsx scripts/import-research.ts [files...]
 */
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { TournamentSchema, type Edition, type Tournament } from "../src/lib/schema";
import { ChangeSchema, diffTournament, type Change } from "../src/lib/changes";
import { todayHelsinki } from "../src/lib/logic";
import { normalizeText } from "../src/lib/textFormat";

const TEXT_FIELDS = ["categories_text", "fee_text", "packages_text", "team_count_text", "level_text", "games_text", "results_text", "terms_text", "notes"];
/** Text-field shape rules (SCHEMA.md "Text fields"), enforced mechanically for any source. */
function tidy(e: Record<string, any>) { // eslint-disable-line @typescript-eslint/no-explicit-any
  for (const k of TEXT_FIELDS) if (typeof e[k] === "string" && e[k] !== "__null__") e[k] = normalizeText(e[k]) || null;
  return e;
}
import { TOURNAMENT_DIR } from "./load";

type Raw = Record<string, any>; // eslint-disable-line @typescript-eslint/no-explicit-any

const RESEARCH_DIR = path.join(process.cwd(), "data", "research");
const args = process.argv.slice(2);
const files = args.length
  ? args
  : readdirSync(RESEARCH_DIR).filter((f) => /^batch-.*\.json$/.test(f)).map((f) => path.join(RESEARCH_DIR, f));

mkdirSync(TOURNAMENT_DIR, { recursive: true });

const slug = (s: string) =>
  s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

const CLEAR = "__null__";

function mergeObj<T extends Record<string, unknown>>(base: T, incoming: Partial<T>): T {
  const out: Record<string, unknown> = { ...base };
  for (const [k, v] of Object.entries(incoming)) {
    if (v === null || v === undefined || (Array.isArray(v) && v.length === 0)) continue;
    // Verification runs write "__null__" to clear a value found to be wrong.
    out[k] = v === CLEAR ? null : v;
  }
  return out as T;
}

function mergeSources(a: Edition["sources"], b: Edition["sources"]): Edition["sources"] {
  const m = new Map(a.map((s) => [s.url, s]));
  for (const s of b) {
    const prev = m.get(s.url);
    if (!prev || prev.accessed < s.accessed) m.set(s.url, s);
  }
  return [...m.values()];
}

let created = 0, updated = 0, skipped = 0;
const today = process.env.CHANGE_DATE ?? todayHelsinki();
const changes: Change[] = [];
const problems: string[] = [];

for (const file of files) {
  const records: Raw[] = JSON.parse(readFileSync(file, "utf8"));
  for (const rec of records) {
    const id = slug(rec.series_id ?? rec.tournament_id ?? rec.name ?? "");
    if (!id) { skipped++; continue; }
    const sources = (rec.sources ?? []).filter((s: Raw) => s?.url);
    const ed: Raw = tidy({ ...(rec.edition ?? {}), confidence: rec.confidence, notes: rec.notes ?? null, sources });
    // Clean up categories the parser can't accept rather than dropping the whole record.
    ed.categories = (ed.categories ?? []).filter((c: Raw) => ["P", "T", "S", "M", "N"].includes(c?.gender));
    for (const k of ["registration_url", "official_url"]) if (ed[k] && !/^https?:\/\//.test(ed[k])) ed[k] = null;

    const history: Raw[] = (rec.past_editions_seen ?? [])
      .filter((p: Raw) => p?.year && p.year !== ed.year)
      .map((p: Raw) => tidy({ ...p, status: "finished", confidence: rec.confidence ?? "low", sources }));

    const fp = path.join(TOURNAMENT_DIR, `${id}.json`);
    const existing: Tournament | null = existsSync(fp) ? TournamentSchema.parse(JSON.parse(readFileSync(fp, "utf8"))) : null;

    const base: Raw = existing ?? { id, editions: [] };
    const merged: Raw = mergeObj(base, {
      id,
      name: rec.name,
      organizer: rec.organizer ? mergeObj((base.organizer as Raw) ?? {}, rec.organizer) : base.organizer ?? {},
      city: rec.city,
      region: rec.region,
      venues: rec.venues,
      surface: rec.surface,
      recurring: rec.recurring,
      first_held_year: rec.first_held_year,
    });
    const editions = new Map<number, Raw>((base.editions as Raw[]).map((e) => [e.year, e]));
    for (const e of [...history, ...(ed.year ? [ed] : [])]) {
      const prev = editions.get(e.year);
      editions.set(e.year, prev ? { ...mergeObj(prev, e), sources: mergeSources(prev.sources ?? [], e.sources ?? []) } : e);
    }
    merged.editions = [...editions.values()].sort((a, b) => a.year - b.year);

    const parsed = TournamentSchema.safeParse(merged);
    if (!parsed.success) {
      problems.push(`${path.basename(file)} ${id}: ${parsed.error.issues.map((i) => `${i.path.join(".")} ${i.message}`).join("; ")}`);
      skipped++;
      continue;
    }
    changes.push(...diffTournament(existing, parsed.data, today));
    writeFileSync(fp, JSON.stringify(parsed.data, null, 2) + "\n");
    if (existing) updated++; else created++;
  }
}
console.log(`created ${created}, updated ${updated}, skipped ${skipped}`);

if (changes.length) {
  const dir = path.join(process.cwd(), "data", "changes");
  mkdirSync(dir, { recursive: true });
  // CHANGE_TAG (e.g. etela) keeps parallel runs on separate files, so their PRs don't conflict.
  const tag = process.env.CHANGE_TAG?.replace(/[^a-z0-9-]/g, "");
  const name = tag ? `${today}-${tag}.json` : `${today}.json`;
  const cf = path.join(dir, name);
  const before: Change[] = existsSync(cf) ? JSON.parse(readFileSync(cf, "utf8")).map((c: unknown) => ChangeSchema.parse(c)) : [];
  writeFileSync(cf, JSON.stringify([...before, ...changes], null, 2) + "\n");
  console.log(`${changes.length} change(s) → data/changes/${name}`);
}
if (problems.length) console.log("Problems:\n" + problems.map((p) => "  - " + p).join("\n"));
