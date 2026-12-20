import type { Tournament, TournamentRow } from "./schema";
import type { ClientRow } from "./clientRow";
import { AREAS, coordsOf, isAreaId, kmBetween, type AreaId } from "./geo";

export type RegistrationState = "open" | "closing_soon" | "closed" | "not_open_yet" | "unknown";

export function registrationState(row: Pick<ClientRow, "edition">, today: string): RegistrationState {
  const e = row.edition;
  if (e.status === "cancelled" || e.status === "full" || e.status === "registration_closed" || e.status === "finished") {
    return "closed";
  }
  if (e.registration_deadline && e.registration_deadline < today) return "closed";
  if (e.registration_opens && e.registration_opens > today) return "not_open_yet";
  if (e.registration_deadline) {
    const days = daysBetween(today, e.registration_deadline);
    if (days <= 14) return "closing_soon";
    return "open";
  }
  if (e.status === "registration_open") return "open";
  return "unknown";
}

export function daysBetween(from: string, to: string): number {
  return Math.round((Date.parse(to) - Date.parse(from)) / 86_400_000);
}

/** Latest edition per tournament that hasn't ended yet (or has no dates). */
export function toRows(tournaments: Tournament[], today: string): TournamentRow[] {
  const rows: TournamentRow[] = [];
  for (const s of tournaments) {
    const upcoming = s.editions
      // An undated edition counts only if it isn't marked finished and isn't from a past year.
      .filter((e) => (e.end_date ? e.end_date >= today : e.status !== "finished" && e.year >= Number(today.slice(0, 4))))
      .sort((a, b) => a.year - b.year)[0];
    if (!upcoming) continue;
    const { editions: _editions, ...rest } = s;
    void _editions;
    rows.push({ ...rest, edition: upcoming });
  }
  return rows.sort(compareRows);
}

function compareRows(a: TournamentRow, b: TournamentRow): number {
  const ad = a.edition.start_date ?? "9999";
  const bd = b.edition.start_date ?? "9999";
  if (ad !== bd) return ad < bd ? -1 : 1;
  return a.name.localeCompare(b.name, "fi");
}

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

export function formatDateRange(start: string | null, end: string | null): string {
  if (!start) return "Päivämäärä ei vielä tiedossa";
  const fmt = (d: string) => {
    const [y, m, day] = d.split("-").map(Number);
    return { y, m, day };
  };
  const s = fmt(start);
  if (!end || end === start) return `${s.day}.${s.m}.${s.y}`;
  const e = fmt(end);
  if (s.y === e.y && s.m === e.m) return `${s.day}.–${e.day}.${e.m}.${e.y}`;
  if (s.y === e.y) return `${s.day}.${s.m}.–${e.day}.${e.m}.${e.y}`;
  return `${s.day}.${s.m}.${s.y}–${e.day}.${e.m}.${e.y}`;
}

/** Today in Helsinki as YYYY-MM-DD. FIXED_TODAY pins it for end-to-end tests (server-side only). */
export function todayHelsinki(): string {
  if (process.env.FIXED_TODAY) return process.env.FIXED_TODAY;
  return new Intl.DateTimeFormat("sv-SE", { timeZone: "Europe/Helsinki" }).format(new Date());
}

export function daysUntil(today: string, iso: string | null): number | null {
  return iso ? daysBetween(today, iso) : null;
}

/** Short Finnish date, e.g. "12.7." or "12.–17.7." (year only when not the current one). */
export function shortRange(start: string | null, end: string | null, today: string): string {
  if (!start) return "Ajankohta auki";
  const [sy, sm, sd] = start.split("-").map(Number);
  const yr = String(sy) === today.slice(0, 4) ? "" : String(sy);
  if (!end || end === start) return `${sd}.${sm}.${yr}`;
  const [ey, em, ed] = end.split("-").map(Number);
  if (sy === ey && sm === em) return `${sd}.–${ed}.${em}.${yr}`;
  return `${sd}.${sm}.–${ed}.${em}.${ey === sy ? yr : ey}`;
}

export const MONTH_NAMES = ["tammikuu", "helmikuu", "maaliskuu", "huhtikuu", "toukokuu", "kesäkuu", "heinäkuu", "elokuu", "syyskuu", "lokakuu", "marraskuu", "joulukuu"];

/**
 * Ticket stub: the dates in full ("13.–14.", or "6.2.–7.3." across months) and the start month's name.
 * The year is in the month header above the cards (groupByMonth). `long` = needs smaller type.
 */
export function ticketStub(start: string | null, end: string | null): { day: string; month: string; long: boolean } {
  if (!start) return { day: "?", month: "ei pvm", long: false };
  const [y, m, d] = start.split("-").map(Number);
  const month = MONTH_NAMES[m - 1];
  if (!end || end === start) return { day: `${d}.`, month, long: false };
  const [ey, em, ed] = end.split("-").map(Number);
  if (ey === y && em === m) return { day: `${d}.–${ed}.`, month, long: false };
  return { day: `${d}.${m}.–${ed}.${em}.`, month, long: true };
}

/** Consecutive rows (already date-sorted) grouped by start month; undated ones last. */
export function groupByMonth<R extends { edition: { start_date: string | null } }>(rows: R[]): { key: string; label: string; rows: R[] }[] {
  const groups: { key: string; label: string; rows: R[] }[] = [];
  for (const r of rows) {
    const sd = r.edition.start_date;
    const key = sd ? sd.slice(0, 7) : "none";
    const label = sd ? `${MONTH_NAMES[Number(sd.slice(5, 7)) - 1]} ${sd.slice(0, 4)}`.toUpperCase() : "PÄIVÄMÄÄRÄ EI VIELÄ TIEDOSSA";
    const last = groups.at(-1);
    if (last?.key === key) last.rows.push(r);
    else groups.push({ key, label, rows: [r] });
  }
  return groups;
}

const WEEKDAYS = ["su", "ma", "ti", "ke", "to", "pe", "la"];
/** "La–su" for a tournament of at most a week, "La" for one day, null otherwise. */
export function weekdays(start: string | null, end: string | null): string | null {
  if (!start) return null;
  const wd = (d: string) => WEEKDAYS[new Date(`${d}T12:00:00Z`).getUTCDay()];
  const text = !end || end === start ? wd(start) : daysBetween(start, end) <= 6 ? `${wd(start)}–${wd(end)}` : null;
  return text && text[0].toUpperCase() + text.slice(1);
}

/** Compact age groups for a card: "P2014–2017" for a full run of years, else "P2012, 2015" (max 2 years shown). */
export function ageChips(categories: { gender: string; birth_year: number | null }[], max = 3): string[] {
  const by = new Map<string, number[]>();
  for (const c of categories) if (c.birth_year && (c.gender === "P" || c.gender === "T")) by.set(c.gender, [...(by.get(c.gender) ?? []), c.birth_year]);
  const chips: string[] = [];
  for (const g of ["P", "T"]) {
    const ys = [...new Set(by.get(g) ?? [])].sort((a, b) => a - b);
    if (!ys.length) continue;
    const full = ys.at(-1)! - ys[0] === ys.length - 1;
    chips.push(ys.length === 1 ? `${g}${ys[0]}` : full ? `${g}${ys[0]}–${ys.at(-1)}` : `${g}${ys.slice(0, 2).join(", ")}${ys.length > 2 ? ` +${ys.length - 2}` : ""}`);
  }
  return chips.slice(0, max);
}
