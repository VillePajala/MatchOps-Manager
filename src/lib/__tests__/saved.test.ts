import { KEYS, LocalDataStore, memoryStorage } from "../dataStore";
import { betaFrom, changesSince, deadlineList, isChanged, latestChangeDates, teamFilters, type SavedTournament } from "../saved";
import type { Change } from "../changes";
import type { ClientRow } from "../clientRow";

function store(initial: Record<string, string> = {}) {
  let t = 0;
  let n = 0;
  const storage = memoryStorage(initial);
  const ds = new LocalDataStore({ storage, now: () => `2026-12-20T10:00:${String(t++).padStart(2, "0")}Z`, uuid: () => `id-${++n}` });
  return { ds, storage };
}
const team = { name: "P2015 Tikka", birth_year: 2015, gender: "P" as const, level: null, home_town: "Espoo" };

describe("LocalDataStore", () => {
  it("stores teams and keeps created_at on update", async () => {
    const { ds } = store();
    const t = await ds.saveTeam(team);
    const u = await ds.saveTeam({ ...team, id: t.id, name: "P2015 Tikka Musta" });
    expect(await ds.getTeams()).toEqual([u]);
    expect(u.created_at).toBe(t.created_at);
    expect(u.updated_at > t.updated_at).toBe(true);
  });

  it("writes the data version on first use", async () => {
    const { ds, storage } = store();
    await ds.getTeams();
    expect(await storage.getItem(KEYS.version)).toBe("1");
  });

  it("saves one record per tournament and team, and updates it", async () => {
    const { ds } = store();
    const a = await ds.saveSaved({ tournament_id: "kurre-cup", team_id: null });
    expect(a.status).toBe("interested");
    const b = await ds.saveSaved({ tournament_id: "kurre-cup", team_id: null, status: "paid", note: "Hotelli varattu" });
    expect(b.id).toBe(a.id);
    expect(await ds.getSaved()).toEqual([b]);
    await ds.saveSaved({ tournament_id: "kurre-cup", team_id: "other" });
    expect(await ds.getSaved()).toHaveLength(2);
  });

  it("deleting a team detaches its saved tournaments and clears the active team", async () => {
    const { ds } = store();
    const t = await ds.saveTeam(team);
    await ds.saveSettings({ active_team_id: t.id });
    await ds.saveSaved({ tournament_id: "kurre-cup", team_id: t.id });
    await ds.deleteTeam(t.id);
    expect(await ds.getTeams()).toEqual([]);
    expect((await ds.getSaved())[0].team_id).toBeNull();
    expect((await ds.getSettings()).active_team_id).toBeNull();
  });

  it("never drops records it can't read: they stay in storage", async () => {
    const { ds, storage } = store({ [KEYS.teams]: JSON.stringify({ bad: { id: "bad", name: "" } }) });
    expect(await ds.getTeams()).toEqual([]);
    await ds.saveTeam(team);
    expect(Object.keys(JSON.parse((await storage.getItem(KEYS.teams))!))).toEqual(["bad", "id-1"]);
  });

  it("survives broken JSON and returns default settings", async () => {
    const { ds } = store({ [KEYS.saved]: "{not json", [KEYS.settings]: "[]" });
    expect(await ds.getSaved()).toEqual([]);
    expect((await ds.getSettings()).active_team_id).toBeNull();
  });

  it("export and import round-trip; the newer record wins", async () => {
    const a = store();
    await a.ds.saveTeam(team);
    await a.ds.saveSaved({ tournament_id: "kurre-cup", team_id: null, note: "uusi" });
    const data = await a.ds.exportAll();
    const b = store();
    await b.ds.importAll(data);
    expect(await b.ds.getSaved()).toEqual(data.saved);
    await b.ds.importAll({ ...data, saved: [{ ...data.saved[0], note: "vanha", updated_at: "2000-01-01T00:00:00Z" }] });
    expect((await b.ds.getSaved())[0].note).toBe("uusi");
  });
});

const saved = (over: Partial<SavedTournament>): SavedTournament => ({
  id: "s", tournament_id: "a", team_id: null, status: "interested", note: "", created_at: "2026-12-01T10:00:00Z", updated_at: "2026-12-01T10:00:00Z", ...over,
});
const row = (id: string, deadline: string | null, start: string | null) =>
  ({ id, name: id, edition: { registration_deadline: deadline, start_date: start } }) as unknown as ClientRow;

describe("saved list logic", () => {
  it("teamFilters maps a team to list filters", () => {
    expect(teamFilters({ ...team, id: "x", created_at: "", updated_at: "" })).toEqual({ birthYear: 2015, gender: "P", home: "Espoo" });
    expect(teamFilters({ ...team, home_town: null, gender: null, id: "x", created_at: "", updated_at: "" })).toEqual({ birthYear: 2015, gender: undefined });
  });

  it("changesSince shows changes after saving or the last visit, whichever is later", () => {
    const ch = (date: string, kind: Change["kind"] = "updated") => ({ date, id: "a", name: "A", kind, year: 2027, fields: [] });
    const changes = [ch("2026-11-30"), ch("2026-12-05"), ch("2026-12-10"), ch("2026-12-12", "new")];
    expect(changesSince(saved({}), changes, null).map((c) => c.date)).toEqual(["2026-12-05", "2026-12-10"]);
    expect(changesSince(saved({}), changes, "2026-12-06").map((c) => c.date)).toEqual(["2026-12-10"]);
    const latest = latestChangeDates(changes);
    expect(latest).toEqual({ a: "2026-12-10" });
    expect(isChanged(saved({}), latest, "2026-12-06")).toBe(true);
    expect(isChanged(saved({}), latest, "2026-12-10")).toBe(false);
    expect(isChanged(saved({ tournament_id: "b" }), latest, null)).toBe(false);
  });

  it("deadlineList: open deadlines first, soonest first; done, past and missing ones after", () => {
    const rows = [row("late", "2027-03-01", "2027-04-01"), row("soon", "2027-01-10", "2027-05-01"), row("past", "2026-12-01", "2027-02-01"), row("paid", "2027-01-01", "2027-03-01")];
    const list = deadlineList(
      [saved({ id: "1", tournament_id: "late" }), saved({ id: "2", tournament_id: "gone" }), saved({ id: "3", tournament_id: "soon" }), saved({ id: "4", tournament_id: "past" }), saved({ id: "5", tournament_id: "paid", status: "paid" })],
      rows, "2026-12-20",
    );
    expect(list.map((e) => e.item.tournament_id)).toEqual(["soon", "late", "past", "paid", "gone"]);
    expect(list[0].deadline).toBe("2027-01-10");
    expect(list[2].deadline).toBeNull();
  });

  it("betaFrom: the link sets the choice, otherwise the stored one holds", () => {
    expect(betaFrom("?beta=1", null)).toEqual({ on: true, store: "1" });
    expect(betaFrom("?beta=0", "1")).toEqual({ on: false, store: "0" });
    expect(betaFrom("?v=2015", "1")).toEqual({ on: true });
    expect(betaFrom("", null)).toEqual({ on: false });
  });
});
