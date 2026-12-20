import { z } from "zod";
import { DATA_VERSION, type ExportData } from "./dataStore";
import { DEFAULT_SETTINGS, SavedSchema, SettingsSchema, TeamSchema, type SavedTournament, type Settings } from "./saved";

/**
 * Keeping the JoJo's list safe while it lives only in one browser (docs/VISION.md step C):
 * a backup file, a share link that carries the list, and when to remind about a backup.
 */

const ExportSchema = z.object({
  app: z.literal("turnauskalenteri"),
  version: z.number().int().min(1).max(DATA_VERSION),
  teams: z.array(TeamSchema),
  saved: z.array(SavedSchema),
  settings: SettingsSchema.optional(),
});

/** The backup file's text. */
export function toBackupFile(data: ExportData): string {
  return JSON.stringify({ app: "turnauskalenteri", ...data }, null, 1);
}

/** Reads a backup file or a share link's payload; null when it isn't ours or is from a newer version. */
export function parseBackup(text: string): ExportData | null {
  try {
    const p = ExportSchema.safeParse(JSON.parse(text));
    if (!p.success) return null;
    return { version: p.data.version, teams: p.data.teams, saved: p.data.saved, settings: p.data.settings ?? DEFAULT_SETTINGS };
  } catch {
    return null;
  }
}

/** The hash part of a share link: `#lista=<base64url>`. In the hash, so the list never reaches the server. */
export const SHARE_PREFIX = "#lista=";

export function toShareHash(data: ExportData): string {
  const json = JSON.stringify({ app: "turnauskalenteri", version: data.version, teams: data.teams, saved: data.saved });
  const bytes = new TextEncoder().encode(json);
  let bin = "";
  for (const b of bytes) bin += String.fromCharCode(b);
  return SHARE_PREFIX + btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

export function fromShareHash(hash: string): ExportData | null {
  if (!hash.startsWith(SHARE_PREFIX)) return null;
  try {
    const b64 = hash.slice(SHARE_PREFIX.length).replace(/-/g, "+").replace(/_/g, "/");
    const bin = atob(b64 + "=".repeat((4 - (b64.length % 4)) % 4));
    return parseBackup(new TextDecoder().decode(Uint8Array.from(bin, (c) => c.charCodeAt(0))));
  } catch {
    return null;
  }
}

export const REMIND_EVERY_DAYS = 30;

/**
 * Remind about a backup when there is something to lose: a saved tournament older than a week, and no
 * backup or reminder in the last 30 days.
 */
export function needsBackupReminder(saved: SavedTournament[], settings: Settings, today: string): boolean {
  const ago = (iso: string) => (Date.parse(today) - Date.parse(iso.slice(0, 10))) / 86_400_000;
  if (!saved.some((s) => ago(s.created_at) >= 7)) return false;
  return !settings.backup_reminded_at || ago(settings.backup_reminded_at) >= REMIND_EVERY_DAYS;
}

/** Safari on iPhone/iPad, not opened from the home screen: it may clear site data after 7 days unused. */
export function needsHomeScreenHint(userAgent: string, standalone: boolean): boolean {
  return /iPhone|iPad|iPod/.test(userAgent) && !standalone;
}
