import { diffTournament, formatValue, groupOf, summarize, weekOf } from "../changes";
import { TournamentSchema, type Tournament } from "../schema";

const src = [{ url: "https://example.com", accessed: "2026-12-19", supports: [] }];
const t = (editions: Record<string, unknown>[]): Tournament =>
  TournamentSchema.parse({ id: "cup", name: "Cup", organizer: {}, editions: editions.map((e) => ({ sources: src, ...e })) });
const D = "2026-12-21";

describe("diffTournament", () => {
  it("marks a first-seen tournament as new", () => {
    expect(diffTournament(null, t([{ year: 2027 }]), D)).toEqual([{ date: D, id: "cup", name: "Cup", kind: "new", year: 2027, fields: [] }]);
  });
  it("records changed watched fields old → new, ignoring source-only refreshes", () => {
    const before = t([{ year: 2027, registration_deadline: "2027-04-30" }]);
    const after = t([{ year: 2027, registration_deadline: "2027-04-15", status: "registration_open" }]);
    expect(diffTournament(before, after, D)[0].fields).toEqual([
      { field: "registration_deadline", old: "2027-04-30", new: "2027-04-15" },
      { field: "status", old: "unknown", new: "registration_open" },
    ]);
    expect(diffTournament(before, before, D)).toEqual([]);
  });
  it("marks a newly announced year as new_edition", () => {
    expect(diffTournament(t([{ year: 2027 }]), t([{ year: 2027 }, { year: 2028 }]), D).map((c) => c.kind)).toEqual(["new_edition"]);
  });
});

describe("groups and summary", () => {
  const upd = (field: string, nw: string | null) => ({ date: D, id: "x", name: "X", kind: "updated" as const, year: 2027, fields: [{ field: field as "status", old: null, new: nw }] });
  it("groups by what matters most", () => {
    expect(groupOf(upd("status", "full"))).toBe("cancelled");
    expect(groupOf(upd("registration_url", "https://a.fi"))).toBe("registration");
    expect(groupOf(upd("start_date", "2027-05-01"))).toBe("dates");
    expect(groupOf(upd("fee_text", "300 €"))).toBe("other");
  });
  it("summarizes in Finnish", () => {
    const c = diffTournament(null, t([{ year: 2027 }]), D)[0];
    expect(summarize([c, c, upd("status", "registration_open")]).map((p) => p.label)).toEqual(["2 uutta", "1 ilmo"]);
  });
  it("formats values", () => {
    expect(formatValue("registration_deadline", "2027-04-05")).toBe("5.4.2027");
    expect(formatValue("status", "full")).toBe("täynnä");
    expect(formatValue("fee_text", null)).toBe("–");
  });
  it("finds the ISO week", () => {
    expect(weekOf("2026-12-21")).toEqual({ monday: "2026-12-21", week: 52 });
    expect(weekOf("2027-01-03")).toEqual({ monday: "2026-12-28", week: 53 });
  });
});
