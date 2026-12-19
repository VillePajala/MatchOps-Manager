/**
 * Upserts data/tournaments/*.json into Supabase and logs field-level changes.
 * Needs SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY (CI secret only — never in the browser).
 */
import { createClient } from "@supabase/supabase-js";
import { loadAll } from "./load";

const url = process.env.SUPABASE_URL;
const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
if (!url || !key) {
  console.error("SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY are required");
  process.exit(1);
}
const commit = process.env.GITHUB_SHA ?? null;
const db = createClient(url, key, { auth: { persistSession: false } });

const TRACKED = [
  "start_date", "end_date", "registration_opens", "registration_deadline", "status",
  "fee_text", "fee_min_eur", "fee_max_eur", "categories", "registration_url", "official_url",
] as const;

async function main() {
  const { tournaments, errors } = loadAll();
  if (errors.length) throw new Error("Data invalid, run npm run data:validate");

  const { data: existing, error } = await db.from("tournament_editions").select("tournament_id, year, doc");
  if (error) throw error;
  const prev = new Map((existing ?? []).map((r) => [`${r.tournament_id}:${r.year}`, r.doc as Record<string, unknown>]));

  const changes: Record<string, unknown>[] = [];
  for (const s of tournaments) {
    const { error: e1 } = await db.from("tournaments").upsert({
      id: s.id, name: s.name, organizer_name: s.organizer.name, city: s.city, region: s.region,
      surface: s.surface, doc: s, updated_at: new Date().toISOString(),
    });
    if (e1) throw e1;

    for (const ed of s.editions) {
      const old = prev.get(`${s.id}:${ed.year}`);
      if (!old) {
        changes.push({ tournament_id: s.id, year: ed.year, field: "created", old_value: null, new_value: null, git_commit: commit });
      } else {
        for (const f of TRACKED) {
          if (JSON.stringify(old[f] ?? null) !== JSON.stringify(ed[f] ?? null)) {
            changes.push({ tournament_id: s.id, year: ed.year, field: f, old_value: old[f] ?? null, new_value: ed[f] ?? null, git_commit: commit });
          }
        }
      }
      const { error: e2 } = await db.from("tournament_editions").upsert({
        tournament_id: s.id, year: ed.year, start_date: ed.start_date, end_date: ed.end_date,
        registration_opens: ed.registration_opens, registration_deadline: ed.registration_deadline,
        status: ed.status, confidence: ed.confidence, fee_min_eur: ed.fee_min_eur, fee_max_eur: ed.fee_max_eur,
        categories: ed.categories, doc: ed, updated_at: new Date().toISOString(),
      });
      if (e2) throw e2;
      if (ed.sources.length) {
        const { error: e3 } = await db.from("tournament_sources").upsert(
          ed.sources.map((src) => ({ tournament_id: s.id, year: ed.year, url: src.url, accessed: src.accessed, supports: src.supports })),
        );
        if (e3) throw e3;
      }
    }
  }
  // Tournament removed from git are removed from the site; their history stays in tournament_changes.
  const ids = new Set(tournaments.map((s) => s.id));
  const { data: all } = await db.from("tournaments").select("id");
  for (const r of all ?? []) {
    if (!ids.has(r.id)) {
      await db.from("tournaments").delete().eq("id", r.id);
      changes.push({ tournament_id: r.id, year: null, field: "removed", old_value: null, new_value: null, git_commit: commit });
    }
  }
  if (changes.length) {
    const { error: e4 } = await db.from("tournament_changes").insert(changes);
    if (e4) throw e4;
  }
  console.log(`Synced ${tournaments.length} tournaments, ${changes.length} change(s) logged`);
}

main().catch((err) => {
  console.error(err instanceof Error ? err.message : err);
  process.exit(1);
});
