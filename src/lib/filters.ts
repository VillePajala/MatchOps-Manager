// The list filters: parsed from and written to the URL, applied to rows.
import type { ClientRow } from "./clientRow";
import { AREAS, coordsOf, isAreaId, kmBetween, type AreaId } from "./geo";
import { registrationState } from "./logic";

export type Filters = {
  q?: string;
  birthYear?: number;
  gender?: "P" | "T";
  region?: string;
  area?: AreaId;
  /** Home town (a key of places.json) and max straight-line distance from it. */
  home?: string;
  km?: number;
  surface?: "indoor" | "outdoor";
  month?: string; // YYYY-MM
  openOnly?: boolean;
};

/** URL keys (Finnish, short): q=haku, v=syntymävuosi, s=P/T, alue, m=maakunta, koti=kotikaupunki, km, kk=YYYY-MM, pinta=halli/ulko, auki=1. */
export function filtersFromParams(p: { get(key: string): string | null }): Filters {
  const v = Number(p.get("v"));
  const s = p.get("s");
  const pinta = p.get("pinta");
  const kk = p.get("kk");
  const alue = p.get("alue");
  const koti = p.get("koti");
  const km = Number(p.get("km"));
  return {
    q: p.get("q") || undefined,
    birthYear: Number.isInteger(v) && v > 1900 ? v : undefined,
    gender: s === "P" || s === "T" ? s : undefined,
    region: p.get("m") || undefined,
    area: isAreaId(alue) ? alue : undefined,
    home: koti && coordsOf(koti) ? koti : undefined,
    km: Number.isInteger(km) && km > 0 ? km : undefined,
    month: kk && /^\d{4}-\d{2}$/.test(kk) ? kk : undefined,
    surface: pinta === "halli" ? "indoor" : pinta === "ulko" ? "outdoor" : undefined,
    openOnly: p.get("auki") === "1" || undefined,
  };
}

export function filtersToParams(f: Filters): URLSearchParams {
  const p = new URLSearchParams();
  if (f.q) p.set("q", f.q);
  if (f.birthYear) p.set("v", String(f.birthYear));
  if (f.gender) p.set("s", f.gender);
  if (f.area) p.set("alue", f.area);
  if (f.region) p.set("m", f.region);
  if (f.home) p.set("koti", f.home);
  if (f.km) p.set("km", String(f.km));
  if (f.month) p.set("kk", f.month);
  if (f.surface) p.set("pinta", f.surface === "indoor" ? "halli" : "ulko");
  if (f.openOnly) p.set("auki", "1");
  return p;
}

export function applyFilters(rows: ClientRow[], f: Filters, today: string): ClientRow[] {
  const q = f.q?.trim().toLowerCase();
  return rows.filter((r) => {
    const e = r.edition;
    if (q) {
      const hay = [r.name, r.city, r.organizer, r.region].filter(Boolean).join(" ").toLowerCase();
      if (!hay.includes(q)) return false;
    }
    if (f.region && r.region !== f.region) return false;
    if (f.area && !(AREAS[f.area].regions as readonly string[]).includes(r.region ?? "")) return false;
    if (f.home && f.km) {
      const km = kmBetween(f.home, r.city);
      if (km === null || km > f.km) return false;
    }
    if (f.surface && r.surface !== f.surface && r.surface !== "mixed") return false;
    if (f.month) {
      if (!e.start_date) return false;
      const end = e.end_date ?? e.start_date;
      if (!(e.start_date.slice(0, 7) <= f.month && end.slice(0, 7) >= f.month)) return false;
    }
    if (f.birthYear || f.gender) {
      // Tournaments with no parsed categories stay visible: we can't rule them out.
      if (e.categories.length > 0) {
        const ok = e.categories.some(
          (c) =>
            (!f.birthYear || c.birth_year === null || c.birth_year === f.birthYear) &&
            (!f.gender || c.gender === f.gender || c.gender === "S"),
        );
        if (!ok) return false;
      }
    }
    if (f.openOnly) {
      const s = registrationState(r, today);
      if (s !== "open" && s !== "closing_soon") return false;
    }
    return true;
  });
}
