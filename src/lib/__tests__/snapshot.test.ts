import { EditionSchema } from "../schema";
import { changedLabels, snapshotOf } from "../snapshot";

const ed = (o: Record<string, unknown> = {}) =>
  EditionSchema.parse({ year: 2027, sources: [{ url: "https://example.com", accessed: "2026-12-19" }], ...o });

describe("changedLabels", () => {
  it("reports nothing when unchanged or never seen", () => {
    expect(changedLabels(snapshotOf(ed()), ed())).toEqual([]);
    expect(changedLabels(undefined, ed())).toEqual([]);
  });
  it("names changed fields once in Finnish", () => {
    const seen = snapshotOf(ed());
    expect(changedLabels(seen, ed({ start_date: "2027-06-01", end_date: "2027-06-02", fee_text: "300 €" }))).toEqual(["päivämäärät", "hinta"]);
  });
  it("flags a new edition year", () => {
    expect(changedLabels(snapshotOf(ed()), ed({ year: 2028 }))).toEqual(["uusi vuosi"]);
  });
});
