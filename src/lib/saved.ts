import { z } from "zod";
import type { Change } from "./changes";
import type { ClientRow } from "./clientRow";
import type { Filters } from "./filters";

/**
 * The JoJo's own list (docs/VISION.md "Saved user data"): teams, saved tournaments, settings.
 * Records have the same shape as the future Supabase tables, so step E can upload them unchanged.
 */

export const TeamSchema = z.object({
  id: z.string(),
  name: z.string().min(1),
  birth_year: z.number().int().nullable(),
  gender: z.enum(["P", "T"]).nullable(),
  level: z.string().nullable(),
  home_town: z.string().nullable(),
  created_at: z.string(),
  updated_at: z.string(),
});
export type Team = z.infer<typeof TeamSchema>;
export type TeamInput = Pick<Team, "name" | "birth_year" | "gender" | "level" | "home_town"> & { id?: string };

/** Where the JoJo is with a saved tournament, in order. */
export const SAVED_STATUSES = { interested: "Kiinnostaa", registered: "Ilmoitettu", paid: "Maksettu", played: "Pelattu" } as const;
export type SavedStatus = keyof typeof SAVED_STATUSES;

export const SavedSchema = z.object({
  id: z.string(),
  tournament_id: z.string(),
  team_id: z.string().nullable(),
  status: z.enum(Object.keys(SAVED_STATUSES) as [SavedStatus, ...SavedStatus[]]),
  note: z.string(),
  created_at: z.string(),
  updated_at: z.string(),
});
export type SavedTournament = z.infer<typeof SavedSchema>;
export type SavedInput = Pick<SavedTournament, "tournament_id" | "team_id"> & Partial<Pick<SavedTournament, "status" | "note">>;

export const SettingsSchema = z.object({
  active_team_id: z.string().nullable(),
  /** Last visit to the list page (YYYY-MM-DD): "Muuttunut" shows changes after it. */
  last_seen_at: z.string().nullable(),
  backup_reminded_at: z.string().nullable(),
});
export type Settings = z.infer<typeof SettingsSchema>;
export const DEFAULT_SETTINGS: Settings = { active_team_id: null, last_seen_at: null, backup_reminded_at: null };

/** The list filters a team stands for: its age group, boys/girls and home town (kept as is if the team has none). */
export function teamFilters(team: Team): Partial<Filters> {
  return { birthYear: team.birth_year ?? undefined, gender: team.gender ?? undefined, ...(team.home_town ? { home: team.home_town } : {}) };
}

const sinceFor = (item: SavedTournament, lastSeen: string | null) => {
  const savedOn = item.created_at.slice(0, 10);
  return lastSeen && lastSeen > savedOn ? lastSeen : savedOn;
};

/** Changes to a saved tournament since the JoJo last looked (or since saving it, if later). */
export function changesSince(item: SavedTournament, changes: Change[], lastSeen: string | null): Change[] {
  const since = sinceFor(item, lastSeen);
  return changes.filter((c) => c.id === item.tournament_id && c.date > since && c.kind !== "new");
}

/** Latest change date per tournament: all the front page needs for "Muuttunut" (the full log is large). */
export function latestChangeDates(changes: Change[]): Record<string, string> {
  const out: Record<string, string> = {};
  for (const c of changes) if (c.kind !== "new" && (!out[c.id] || c.date > out[c.id])) out[c.id] = c.date;
  return out;
}

/** Same answer as `changesSince(...).length > 0`, from `latestChangeDates`. */
export function isChanged(item: SavedTournament, latest: Record<string, string>, lastSeen: string | null): boolean {
  const d = latest[item.tournament_id];
  return !!d && d > sinceFor(item, lastSeen);
}

export type DeadlineEntry = { item: SavedTournament; row: ClientRow | undefined; deadline: string | null };

/**
 * Saved tournaments in the order the JoJo has to act: open registration deadlines first (soonest first),
 * then the rest by tournament date; tournaments no longer in the data last.
 */
export function deadlineList(saved: SavedTournament[], rows: ClientRow[], today: string): DeadlineEntry[] {
  const byId = new Map(rows.map((r) => [r.id, r]));
  const entries = saved.map((item) => {
    const row = byId.get(item.tournament_id);
    const dl = row?.edition.registration_deadline ?? null;
    const actionable = item.status === "interested" && dl && dl >= today;
    return { item, row, deadline: actionable ? dl : null };
  });
  const key = (e: DeadlineEntry) => [e.row ? 0 : 1, e.deadline ? 0 : 1, e.deadline ?? e.row?.edition.start_date ?? "9999"].join("|");
  return entries.sort((a, b) => key(a).localeCompare(key(b)));
}

/** Beta toggle: `?beta=1` turns the list on in this browser, `?beta=0` off; otherwise the stored choice holds. */
export function betaFrom(search: string, stored: string | null): { on: boolean; store?: "1" | "0" } {
  const v = new URLSearchParams(search).get("beta");
  if (v === "1" || v === "0") return { on: v === "1", store: v };
  return { on: stored === "1" };
}
