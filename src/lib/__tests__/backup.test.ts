import { DATA_VERSION, type ExportData } from "../dataStore";
import { fromShareHash, needsBackupReminder, needsHomeScreenHint, parseBackup, toBackupFile, toShareHash } from "../backup";
import { DEFAULT_SETTINGS, type SavedTournament } from "../saved";

const saved = (created: string): SavedTournament => ({
  id: "s1", tournament_id: "kurre-cup", team_id: "t1", status: "registered", note: "Hotelli ✓ ä ö", created_at: created, updated_at: created,
});
const data: ExportData = {
  version: DATA_VERSION,
  teams: [{ id: "t1", name: "P2015 Äijät", birth_year: 2015, gender: "P", level: null, home_town: "Espoo", created_at: "2026-12-01T10:00:00Z", updated_at: "2026-12-01T10:00:00Z" }],
  saved: [saved("2026-12-01T10:00:00Z")],
  settings: { ...DEFAULT_SETTINGS, active_team_id: "t1" },
};

describe("backup file", () => {
  it("round-trips", () => {
    expect(parseBackup(toBackupFile(data))).toEqual(data);
  });
  it("rejects other files, broken JSON and newer versions", () => {
    expect(parseBackup("{}")).toBeNull();
    expect(parseBackup("not json")).toBeNull();
    expect(parseBackup(JSON.stringify({ app: "turnauskalenteri", version: DATA_VERSION + 1, teams: [], saved: [] }))).toBeNull();
    expect(parseBackup(JSON.stringify({ app: "other", version: 1, teams: [], saved: [] }))).toBeNull();
  });
});

describe("share link", () => {
  it("round-trips teams and saved tournaments (with non-ASCII text), not settings", () => {
    const hash = toShareHash(data);
    expect(hash).toMatch(/^#lista=[A-Za-z0-9_-]+$/);
    expect(fromShareHash(hash)).toEqual({ ...data, settings: DEFAULT_SETTINGS });
  });
  it("ignores other hashes and garbage", () => {
    expect(fromShareHash("#top")).toBeNull();
    expect(fromShareHash("#lista=%%%")).toBeNull();
    expect(fromShareHash("#lista=e30")).toBeNull(); // "{}"
  });
});

describe("reminders", () => {
  it("backup: only with something a week old, then every 30 days", () => {
    expect(needsBackupReminder([], DEFAULT_SETTINGS, "2026-12-20")).toBe(false);
    expect(needsBackupReminder([saved("2026-12-18T10:00:00Z")], DEFAULT_SETTINGS, "2026-12-20")).toBe(false);
    expect(needsBackupReminder([saved("2026-12-01T10:00:00Z")], DEFAULT_SETTINGS, "2026-12-20")).toBe(true);
    expect(needsBackupReminder([saved("2026-12-01T10:00:00Z")], { ...DEFAULT_SETTINGS, backup_reminded_at: "2026-12-10" }, "2026-12-20")).toBe(false);
    expect(needsBackupReminder([saved("2026-12-01T10:00:00Z")], { ...DEFAULT_SETTINGS, backup_reminded_at: "2026-11-15" }, "2026-12-20")).toBe(true);
  });
  it("home screen hint: iPhone Safari only, not when opened from the home screen", () => {
    const ios = "Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 Safari/604.1";
    expect(needsHomeScreenHint(ios, false)).toBe(true);
    expect(needsHomeScreenHint(ios, true)).toBe(false);
    expect(needsHomeScreenHint("Mozilla/5.0 (Linux; Android 14; Pixel 7) Chrome/130", false)).toBe(false);
  });
});
