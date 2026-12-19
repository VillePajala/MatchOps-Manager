import type { Edition, TournamentRow } from "./schema";

/** Slim row sent to the browser (no sources/past editions). */
export type ClientRow = Pick<TournamentRow, "id" | "name" | "city" | "region" | "surface"> & {
  organizer: string | null;
  edition: Omit<Edition, "sources" | "notes">;
};

export function toClientRow(r: TournamentRow): ClientRow {
  const { sources: _s, notes: _n, ...edition } = r.edition;
  void _s;
  void _n;
  return { id: r.id, name: r.name, city: r.city, region: r.region, surface: r.surface, organizer: r.organizer.name, edition };
}
