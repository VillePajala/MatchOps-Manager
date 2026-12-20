import { formatText, normalizeText, sourceLabel } from "../textFormat";

describe("formatText", () => {
  it("splits a dated list with heading and closing sentence (Huima example)", () => {
    const f = formatText("Yksipäiväiset lauantaiturnaukset: 21.11. P2017 5v5; 28.11. P2018 5v5; 13.2. P2014 8v8 (2 paikkaa vapaana 19.12.); 20.3. P2013 11v11. Useimmat sarjat täynnä.");
    expect(f.heading).toBe("Yksipäiväiset lauantaiturnaukset");
    expect(f.items).toEqual([
      { date: "21.11.", label: null, text: "P2017 5v5" },
      { date: "28.11.", label: null, text: "P2018 5v5" },
      { date: "13.2.", label: null, text: "P2014 8v8 (2 paikkaa vapaana 19.12.)" },
      { date: "20.3.", label: null, text: "P2013 11v11" },
    ]);
    expect(f.footer).toBe("Useimmat sarjat täynnä.");
  });
  it("labels label: value items and keeps plain text as one item", () => {
    expect(formatText("Pojat: B7–B16; Tytöt: G7–G18").items.map((i) => i.label)).toEqual(["Pojat", "Tytöt"]);
    expect(formatText("5v5 ja 8v8 140 €/joukkue, 11v11 170 €")).toEqual({ heading: null, items: [{ date: null, label: null, text: "5v5 ja 8v8 140 €/joukkue, 11v11 170 €" }], footer: null });
  });
  it("handles date ranges", () => {
    expect(formatText("5.–7.2. T2012; 1.3. P2014").items[0]).toEqual({ date: "5.–7.2.", label: null, text: "T2012" });
  });
});

describe("normalizeText", () => {
  it("turns pasted layout into the '; ' shape", () => {
    expect(normalizeText("• P2016 8v8\n• P2015 8v8\n\n- T2014  11v11 ;; ")).toBe("P2016 8v8; P2015 8v8; T2014 11v11");
    expect(normalizeText("Hinta <b>140 €</b>/joukkue")).toBe("Hinta 140 € /joukkue");
    expect(normalizeText("21.11. P2017 5v5; 28.11. P2018 5v5")).toBe("21.11. P2017 5v5; 28.11. P2018 5v5");
  });
});

describe("sentence fallback for older text", () => {
  it("splits long text without semicolons into labelled sentences", () => {
    const t = "Pojat B7–B16 (2020–2011): B7 4v4, B8–B10 5v5, B14–B16 11v11, lisäksi harrastesarjat B11H–B15H. Tytöt G7–G18 (2020–2009): G7 4v4, G8–G10 5v5, G14–G18 11v11. B7–B10 tasot: Kilpa, Yleis, Harraste.";
    expect(formatText(t).items.map((i) => i.label)).toEqual(["Pojat B7–B16 (2020–2011)", "Tytöt G7–G18 (2020–2009)"]);
  });
});

describe("dates are not sentence ends", () => {
  it("keeps '31.1. Pajamäen…' as one dated item", () => {
    const f = formatText("Pojat ja tytöt: 30.1. Töölö 5v5; 31.1. Pajamäen kuplahalli 2020–2021 syntyneet 4v4");
    expect(f.items.at(-1)).toEqual({ date: "31.1.", label: null, text: "Pajamäen kuplahalli 2020–2021 syntyneet 4v4" });
    expect(f.footer).toBeNull();
  });
});

describe("sourceLabel", () => {
  it("shows the host without www and the last path segment", () => {
    expect(sourceLabel("https://www.example.fi/turnaukset/kevat-cup/")).toBe("example.fi › kevat-cup");
    expect(sourceLabel("https://example.fi/")).toBe("example.fi");
    expect(sourceLabel("https://example.fi/t%C3%A4hti")).toBe("example.fi › tähti");
  });
  it("returns anything that isn't a URL as it is", () => {
    expect(sourceLabel("not a url")).toBe("not a url");
  });
});
