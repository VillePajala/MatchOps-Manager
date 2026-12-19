import { existsSync, readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { TournamentSchema, type Tournament } from "../src/lib/schema";
import { areaOf, coordsOf } from "../src/lib/geo";
import { ChangeSchema } from "../src/lib/changes";

export const TOURNAMENT_DIR = path.join(process.cwd(), "data", "tournaments");

export function loadAll(): { tournaments: Tournament[]; errors: string[] } {
  const tournaments: Tournament[] = [];
  const errors: string[] = [];
  let files: string[] = [];
  try {
    files = readdirSync(TOURNAMENT_DIR).filter((f) => f.endsWith(".json"));
  } catch {
    return { tournaments, errors };
  }
  for (const f of files) {
    try {
      const parsed = TournamentSchema.safeParse(JSON.parse(readFileSync(path.join(TOURNAMENT_DIR, f), "utf8")));
      if (!parsed.success) {
        errors.push(`${f}: ${parsed.error.issues.map((i) => `${i.path.join(".")} ${i.message}`).join("; ")}`);
        continue;
      }
      if (`${parsed.data.id}.json` !== f) errors.push(`${f}: id "${parsed.data.id}" must match file name`);
      if (!coordsOf(parsed.data.city))
        errors.push(`${f}: city "${parsed.data.city}" not in src/lib/places.json (use the municipality name; see scripts/build-places.ts)`);
      if (parsed.data.region && !areaOf(parsed.data.region))
        errors.push(`${f}: region "${parsed.data.region}" is not a maakunta listed in AREAS (src/lib/geo.ts)`);
      const years = parsed.data.editions.map((e) => e.year);
      if (new Set(years).size !== years.length) errors.push(`${f}: duplicate edition years`);
      for (const e of parsed.data.editions) {
        if (e.start_date && e.end_date && e.end_date < e.start_date) errors.push(`${f} ${e.year}: end before start`);
        if (e.registration_deadline && e.start_date && e.registration_deadline > e.start_date)
          errors.push(`${f} ${e.year}: registration deadline after start`);
      }
      tournaments.push(parsed.data);
    } catch (err) {
      errors.push(`${f}: ${(err as Error).message}`);
    }
  }
  const changeDir = path.join(process.cwd(), "data", "changes");
  for (const f of existsSync(changeDir) ? readdirSync(changeDir).filter((x) => x.endsWith(".json")) : []) {
    try {
      for (const c of JSON.parse(readFileSync(path.join(changeDir, f), "utf8"))) {
        const r = ChangeSchema.safeParse(c);
        if (!r.success) errors.push(`changes/${f}: ${r.error.issues.map((i) => `${i.path.join(".")} ${i.message}`).join("; ")}`);
      }
    } catch (err) {
      errors.push(`changes/${f}: ${(err as Error).message}`);
    }
  }
  return { tournaments, errors };
}
