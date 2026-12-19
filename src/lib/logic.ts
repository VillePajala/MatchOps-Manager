import type { Tournament, TournamentRow } from "./schema";
import type { ClientRow } from "./clientRow";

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
      .filter((e) => !e.end_date || e.end_date >= today)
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
  surface?: "indoor" | "outdoor";
  month?: string; // YYYY-MM
  openOnly?: boolean;
};

/** URL keys (Finnish, short): q=haku, v=syntymävuosi, s=P/T, m=maakunta, kk=YYYY-MM, pinta=halli/ulko, auki=1. */
export function filtersFromParams(p: { get(key: string): string | null }): Filters {
  const v = Number(p.get("v"));
  const s = p.get("s");
  const pinta = p.get("pinta");
  const kk = p.get("kk");
  return {
    q: p.get("q") || undefined,
    birthYear: Number.isInteger(v) && v > 1900 ? v : undefined,
    gender: s === "P" || s === "T" ? s : undefined,
    region: p.get("m") || undefined,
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
  if (f.region) p.set("m", f.region);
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

export function todayHelsinki(): string {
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
