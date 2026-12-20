// Dates in Helsinki time and their Finnish display forms (YYYY-MM-DD strings throughout).

export function daysBetween(from: string, to: string): number {
  return Math.round((Date.parse(to) - Date.parse(from)) / 86_400_000);
}

/** Latest edition per tournament that hasn't ended yet (or has no dates). */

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
