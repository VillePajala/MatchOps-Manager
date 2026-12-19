import "server-only";
import { readdir, readFile } from "node:fs/promises";
import path from "node:path";
import { createClient } from "@supabase/supabase-js";
import { TournamentSchema, type Tournament } from "./schema";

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

async function loadFromFiles(): Promise<Tournament[]> {
  const dir = path.join(process.cwd(), "data", "tournaments");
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
