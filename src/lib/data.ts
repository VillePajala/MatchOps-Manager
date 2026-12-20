import "server-only";
import { readdir, readFile } from "node:fs/promises";
import path from "node:path";
import { createClient } from "@supabase/supabase-js";
import { TournamentSchema, type Tournament } from "./schema";
import { ChangeSchema, type Change } from "./changes";

/**
 * Tournament data: Supabase when configured (production), otherwise the
 * JSON files in data/tournaments (local development, previews).
 * The JSON files in git are the editorial source of truth; Supabase is a
 * synced copy that also keeps the change history.
 */
export async function loadTournaments(): Promise<Tournament[]> {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (url && key) return loadFromSupabase(url, key);
  return loadFromFiles();
}

/** Data root: the repo's data/ folder, or a frozen fixture set for end-to-end tests (TOURNAMENT_DATA_DIR). */
function dataDir(sub: string): string {
  return path.join(process.env.TOURNAMENT_DATA_DIR ?? path.join(process.cwd(), "data"), sub);
}

async function loadFromFiles(): Promise<Tournament[]> {
  const dir = dataDir("tournaments");
  let files: string[] = [];
  try {
    files = (await readdir(dir)).filter((f) => f.endsWith(".json"));
  } catch {
    return [];
  }
  const out: Tournament[] = [];
  for (const f of files) {
    const raw = JSON.parse(await readFile(path.join(dir, f), "utf8"));
    out.push(TournamentSchema.parse(raw));
  }
  return out;
}

async function loadFromSupabase(url: string, key: string): Promise<Tournament[]> {
  const supabase = createClient(url, key, { auth: { persistSession: false } });
  const { data, error } = await supabase.from("tournaments").select("doc");
  if (error) throw new Error("Turnausten haku epäonnistui");
  return (data ?? []).map((r) => TournamentSchema.parse(r.doc));
}

/** Change log (data/changes/*.json, written by scripts/import-research.ts), newest first. */
export async function loadChanges(): Promise<Change[]> {
  const dir = dataDir("changes");
  let files: string[] = [];
  try {
    files = (await readdir(dir)).filter((f) => f.endsWith(".json"));
  } catch {
    return [];
  }
  const out: Change[] = [];
  for (const f of files) {
    for (const c of JSON.parse(await readFile(path.join(dir, f), "utf8"))) out.push(ChangeSchema.parse(c));
  }
  return out.sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : a.name.localeCompare(b.name, "fi")));
}
