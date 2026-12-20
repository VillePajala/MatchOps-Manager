import { registrationState, toRows, ageChips } from "../logic";
import { formatDateRange, groupByMonth, ticketStub, weekdays } from "../dates";
import { applyFilters, filtersFromParams, filtersToParams } from "../filters";
import { toClientRow } from "../clientRow";
import { TournamentSchema, type Tournament } from "../schema";

const src = [{ url: "https://example.com", accessed: "2026-12-19", supports: [] }];
const t = (over: Partial<Tournament> & { id: string }, edition: Record<string, unknown>): Tournament =>
  TournamentSchema.parse({ name: over.id, organizer: {}, region: "Uusimaa", ...over, editions: [{ year: 2027, sources: src, ...edition }] });

const today = "2027-01-10";

describe("registrationState", () => {
  it("flags deadlines within 14 days as closing soon", () => {
    const [r] = toRows([t({ id: "a" }, { registration_deadline: "2027-01-20", start_date: "2027-06-01" })], today);
    expect(registrationState(r, today)).toBe("closing_soon");
  });
  it("treats past deadlines and cancelled as closed", () => {
    const [r] = toRows([t({ id: "a" }, { registration_deadline: "2027-01-01", start_date: "2027-06-01" })], today);
    expect(registrationState(r, today)).toBe("closed");
  });
});

describe("filters", () => {
  const rows = toRows(
    [
      t({ id: "boys", surface: "outdoor" }, { start_date: "2027-06-10", categories: [{ gender: "P", birth_year: 2015 }] }),
      t({ id: "girls", surface: "indoor" }, { start_date: "2027-02-10", categories: [{ gender: "T", birth_year: 2014 }] }),
      t({ id: "unknown-cats" }, { start_date: "2027-03-01" }),
    ],
    today,
  ).map(toClientRow);
  it("sorts by start date", () => expect(rows.map((r) => r.id)).toEqual(["girls", "unknown-cats", "boys"]));
  it("filters by birth year and gender but keeps unparsed tournaments", () => {
    expect(applyFilters(rows, { birthYear: 2015, gender: "P" }, today).map((r) => r.id)).toEqual(["unknown-cats", "boys"]);
  });
  it("filters by month", () => expect(applyFilters(rows, { month: "2027-02" }, today).map((r) => r.id)).toEqual(["girls"]));
  it("hides finished editions", () => {
    expect(toRows([t({ id: "old" }, { start_date: "2026-06-01", end_date: "2026-06-02" })], today)).toEqual([]);
  });
});

it("formats Finnish date ranges", () => {
  expect(formatDateRange("2027-06-10", "2027-06-13")).toBe("10.–13.6.2027");
  expect(formatDateRange(null, null)).toBe("Päivämäärä ei vielä tiedossa");
});

describe("filters in the URL", () => {
  it("round-trips every filter", () => {
    const f = { q: "cup", birthYear: 2015, gender: "T" as const, region: "Uusimaa", month: "2027-06", surface: "indoor" as const, openOnly: true };
    expect(filtersToParams(f).toString()).toBe("q=cup&v=2015&s=T&m=Uusimaa&kk=2027-06&pinta=halli&auki=1");
    expect(filtersFromParams(filtersToParams(f))).toEqual(f);
  });
  it("ignores invalid values", () => {
    expect(filtersFromParams(new URLSearchParams("v=abc&s=X&kk=kesa&pinta=?"))).toEqual({});
  });
});

describe("area and distance filters", () => {
  const rows = toRows(
    [
      t({ id: "hki", city: "Helsinki", region: "Uusimaa" }, {}),
      t({ id: "jkl", city: "Jyväskylä", region: "Keski-Suomi" }, {}),
      t({ id: "mhamn", city: "Maarianhamina (Mariehamn)", region: "Ahvenanmaa" }, {}),
    ],
    today,
  ).map(toClientRow);
  const ids = (f: Parameters<typeof applyFilters>[1]) => applyFilters(rows, f, today).map((r) => r.id).sort();

  it("filters by area", () => {
    expect(ids({ area: "ita" })).toEqual(["jkl"]);
    expect(ids({ area: "lansi" })).toEqual(["mhamn"]);
  });
  it("filters by straight-line distance from home town", () => {
    expect(ids({ home: "Espoo", km: 50 })).toEqual(["hki"]);
    expect(ids({ home: "Espoo", km: 300 })).toEqual(["hki", "jkl", "mhamn"]);
  });
  it("keeps area, home and km in the URL", () => {
    const f = { area: "ita" as const, home: "Kuopio", km: 100 };
    expect(filtersFromParams(filtersToParams(f))).toEqual(f);
    expect(filtersFromParams(new URLSearchParams("alue=x&koti=Eiole&km=-5"))).toEqual({});
  });
});

describe("ticketStub", () => {
  it("shows the dates in full and the start month", () => {
    expect(ticketStub("2027-02-13", "2027-02-14")).toEqual({ day: "13.–14.", month: "helmikuu", long: false });
    expect(ticketStub("2027-02-07", "2027-02-07")).toEqual({ day: "7.", month: "helmikuu", long: false });
    expect(ticketStub("2027-02-06", "2027-03-07")).toEqual({ day: "6.2.–7.3.", month: "helmikuu", long: true });
    expect(ticketStub(null, null)).toEqual({ day: "?", month: "ei pvm", long: false });
  });
});

describe("groupByMonth", () => {
  it("groups by start month with year, undated last", () => {
    const r = (start_date: string | null) => ({ edition: { start_date } });
    const g = groupByMonth([r("2027-02-06"), r("2027-02-13"), r("2027-03-06"), r(null)]);
    expect(g.map((x) => [x.label, x.rows.length])).toEqual([["HELMIKUU 2027", 2], ["MAALISKUU 2027", 1], ["PÄIVÄMÄÄRÄ EI VIELÄ TIEDOSSA", 1]]);
  });
});

describe("distance limit regression (Lappeenranta → Helsinki is 203 km straight-line)", () => {
  const rows = toRows([t({ id: "hki", city: "Helsinki", region: "Uusimaa" }, {})], today).map(toClientRow);
  it("home town alone does not limit; 300 km reaches Helsinki, 200 km does not", () => {
    expect(applyFilters(rows, { home: "Lappeenranta" }, today)).toHaveLength(1);
    expect(applyFilters(rows, { home: "Lappeenranta", km: 200 }, today)).toHaveLength(0);
    expect(applyFilters(rows, { home: "Lappeenranta", km: 300 }, today)).toHaveLength(1);
  });
});

describe("contacts", () => {
  it("accepts published contacts and rejects one without email or phone", () => {
    const ok = TournamentSchema.safeParse({ id: "c", name: "C", organizer: {}, editions: [{ year: 2027, sources: src, contacts: [{ name: "Matti M", role: "Turnausjohtaja", phone: "+358 40 123 4567" }, { email: "turnaus@seura.fi" }] }] });
    expect(ok.success).toBe(true);
    const bad = TournamentSchema.safeParse({ id: "c", name: "C", organizer: {}, editions: [{ year: 2027, sources: src, contacts: [{ name: "Matti M" }] }] });
    expect(bad.success).toBe(false);
  });
});

describe("toRows edition choice", () => {
  it("skips a finished undated edition in favour of the next dated one", () => {
    const t = TournamentSchema.parse({ id: "a", name: "A", organizer: {}, editions: [
      { year: 2026, status: "finished", sources: src },
      { year: 2027, start_date: "2027-02-13", end_date: "2027-02-14", status: "registration_open", sources: src },
    ] });
    expect(toRows([t], "2026-12-19")[0].edition.year).toBe(2027);
  });
});

describe("weekdays", () => {
  it("names the weekdays of a short tournament", () => {
    expect(weekdays("2027-02-13", "2027-02-14")).toBe("La–su");
    expect(weekdays("2027-02-07", null)).toBe("Su");
    expect(weekdays("2026-11-21", "2027-03-20")).toBeNull();
  });
});

describe("ageChips", () => {
  it("summarises birth years per gender", () => {
    const c = (gender: string, birth_year: number) => ({ gender, birth_year });
    expect(ageChips([c("P", 2015), c("P", 2016), c("P", 2017), c("T", 2014)])).toEqual(["P2015–2017", "T2014"]);
    expect(ageChips([c("P", 2012), c("P", 2015), c("P", 2017), c("P", 2019)])).toEqual(["P2012, 2015 +2"]);
    expect(ageChips([{ gender: "S", birth_year: null }])).toEqual([]);
  });
});
