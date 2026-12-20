// Tournament rows: the edition to show, sort order, registration state and age-group chips.
import type { Tournament, TournamentRow } from "./schema";
import type { ClientRow } from "./clientRow";
import { daysBetween } from "./dates";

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
