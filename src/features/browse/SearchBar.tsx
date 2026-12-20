import type { Filters } from "@/lib/filters";
import { Button } from "@/components/ui/Button";
import { Chip, ChipRow } from "@/components/ui/Chip";
import { SearchInput } from "@/components/ui/Field";
import type { TeamChip } from "./useTeamView";

type Props = {
  filters: Filters;
  set: (patch: Partial<Filters>) => void;
  extra: number;
  openSheet: () => void;
  /** Beta: the JoJo's teams, first in the chip row. */
  teams: TeamChip[];
  pickTeam: (id: string) => void;
};

/** Search field, the filter-sheet button and the quick filter chips. */
export function SearchBar({ filters, set, extra, openSheet, teams, pickTeam }: Props) {
  return (
    <>
      <div className="flex gap-2">
        <SearchInput
          label="Hae turnausta tai kaupunkia"
          placeholder="Hae turnausta"
          value={filters.q ?? ""}
          onChange={(v) => set({ q: v || undefined })}
          onClear={() => set({ q: undefined })}
        />
        <Button variant="accent" className="shrink-0" onClick={openSheet}>Suodata{extra ? ` (${extra})` : ""}</Button>
      </div>
      <ChipRow>
        {teams.map((t) => <Chip key={t.id} tone="dark" active={t.active} onClick={() => pickTeam(t.id)}>{t.name}</Chip>)}
        <Chip tone="dark" active={!!filters.home} onClick={openSheet}>
          {filters.home ? `${filters.home}${filters.km ? ` ≤ ${filters.km} km` : ""}` : "Kotikaupunki"}
        </Chip>
        <Chip tone="dark" active={!!filters.openOnly} onClick={() => set({ openOnly: !filters.openOnly || undefined })}>Ilmo auki</Chip>
        <Chip tone="dark" active={filters.surface === "indoor"} onClick={() => set({ surface: filters.surface === "indoor" ? undefined : "indoor" })}>Halli</Chip>
        <Chip tone="dark" active={filters.surface === "outdoor"} onClick={() => set({ surface: filters.surface === "outdoor" ? undefined : "outdoor" })}>Ulkona</Chip>
      </ChipRow>
    </>
  );
}
