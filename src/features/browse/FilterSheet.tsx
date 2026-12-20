import { useMemo } from "react";
import { AREAS, PLACE_NAMES, coordsOf, type AreaId } from "@/lib/geo";
import type { Filters } from "@/lib/filters";
import { Button } from "@/components/ui/Button";
import { Chip } from "@/components/ui/Chip";
import { FormField, Select, TextInput } from "@/components/ui/Field";
import { Sheet } from "@/components/ui/Sheet";
import { saveHome } from "@/lib/homeTown";

type Props = {
  filters: Filters;
  set: (patch: Partial<Filters>) => void;
  today: string;
  regions: string[];
  shownCount: number;
  /** null = show the active home town; a string = what the user is typing. */
  homeText: string | null;
  setHomeText: (text: string | null) => void;
  close: () => void;
};

export const KMS = [50, 100, 200, 300];
const MONTHS = ["tammi", "helmi", "maalis", "huhti", "touko", "kesä", "heinä", "elo", "syys", "loka", "marras", "joulu"];


/** The filter bottom sheet (a centred dialog on desktop). */
export function FilterSheet({ filters, set, today, regions, shownCount, homeText, setHomeText, close }: Props) {
  const months = useMemo(() => {
    const [y, m] = today.split("-").map(Number);
    return Array.from({ length: 12 }, (_, i) => {
      const mm = ((m - 1 + i) % 12) + 1;
      const yy = y + Math.floor((m - 1 + i) / 12);
      return { value: `${yy}-${String(mm).padStart(2, "0")}`, label: `${MONTHS[mm - 1]}${yy !== y ? " " + yy : ""}` };
    });
  }, [today]);
  const thisYear = Number(today.slice(0, 4));
  const birthYears = Array.from({ length: 14 }, (_, i) => thisYear - 6 - i);
  const areaRegions = filters.area ? regions.filter((r) => (AREAS[filters.area!].regions as readonly string[]).includes(r)) : regions;
  const setArea = (area: AreaId | undefined) =>
    set({ area, region: area && filters.region && !(AREAS[area].regions as readonly string[]).includes(filters.region) ? undefined : filters.region });
  const onHome = (text: string) => {
    setHomeText(text);
    if (!text) {
      saveHome(undefined);
      set({ home: undefined, km: undefined });
    } else if (coordsOf(text)) {
      saveHome(text);
      set({ home: text }); // no distance limit until the user picks one
    }
  };

  const clearAll = () => {
    setHomeText("");
    saveHome(undefined);
    set({ q: undefined, openOnly: undefined, surface: undefined, birthYear: undefined, gender: undefined, area: undefined, region: undefined, home: undefined, km: undefined, month: undefined });
  };

  return (
    <Sheet label="Suodattimet" title="Suodata" onClose={close}>
      <FormField label="Ikäluokka (syntymävuosi)">
        <div className="flex flex-wrap gap-2">
          {birthYears.map((y) => (
            <Chip key={y} active={filters.birthYear === y} onClick={() => set({ birthYear: filters.birthYear === y ? undefined : y })}>{y}</Chip>
          ))}
        </div>
      </FormField>
      <FormField label="Joukkue">
        <div className="flex gap-2">
          {(["P", "T"] as const).map((g) => (
            <Chip key={g} active={filters.gender === g} onClick={() => set({ gender: filters.gender === g ? undefined : g })}>{g === "P" ? "Pojat" : "Tytöt"}</Chip>
          ))}
        </div>
      </FormField>
      <FormField label="Kotikaupunki ja etäisyys (linnuntietä)">
        <TextInput
          aria-label="Kotikaupunki"
          list="places"
          value={homeText ?? filters.home ?? ""}
          onChange={(e) => onHome(e.target.value)}
          placeholder="Esim. Jyväskylä"
          autoComplete="off"
        />
        <datalist id="places">{PLACE_NAMES.map((n) => <option key={n} value={n} />)}</datalist>
        {homeText && !filters.home && <p className="mt-1 text-caption text-flag">Valitse paikkakunta listasta.</p>}
        {filters.home && <p className="mt-1 text-caption text-muted">Kotikaupunki muistetaan tällä laitteella.</p>}
        {filters.home && (
          <div className="mt-2 flex flex-wrap gap-2">
            {KMS.map((k) => <Chip key={k} active={filters.km === k} onClick={() => set({ km: k })}>≤ {k} km</Chip>)}
            <Chip active={!filters.km} onClick={() => set({ km: undefined })}>Ei rajaa</Chip>
          </div>
        )}
      </FormField>
      <FormField label="Alue">
        <div className="flex flex-wrap gap-2">
          <Chip active={!filters.area} onClick={() => setArea(undefined)}>Koko Suomi</Chip>
          {(Object.keys(AREAS) as AreaId[]).map((a) => (
            <Chip key={a} active={filters.area === a} onClick={() => setArea(filters.area === a ? undefined : a)}>{AREAS[a].label}</Chip>
          ))}
        </div>
      </FormField>
      <FormField label="Maakunta">
        <Select aria-label="Maakunta" value={filters.region ?? ""} onChange={(e) => set({ region: e.target.value || undefined })}>
          <option value="">{filters.area ? `Koko ${AREAS[filters.area].label}` : "Koko Suomi"}</option>
          {areaRegions.map((r) => <option key={r}>{r}</option>)}
        </Select>
      </FormField>
      <FormField label="Kuukausi">
        <div className="flex flex-wrap gap-2">
          {months.map((m) => (
            <Chip key={m.value} active={filters.month === m.value} onClick={() => set({ month: filters.month === m.value ? undefined : m.value })}>{m.label}</Chip>
          ))}
        </div>
      </FormField>
      <div className="flex gap-2 pt-2">
        <Button size="lg" className="flex-1" onClick={clearAll}>Tyhjennä</Button>
        <Button size="lg" variant="dark" className="flex-1" onClick={close}>Näytä {shownCount}</Button>
      </div>
    </Sheet>
  );
}
