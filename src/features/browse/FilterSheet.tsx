import { useMemo } from "react";
import { AREAS, PLACE_NAMES, coordsOf, type AreaId } from "@/lib/geo";
import type { Filters } from "@/lib/filters";
import { saveHome } from "./homeTown";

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

// opt: an option inside the paper-coloured filter sheet.
const opt = (active: boolean) =>
  `h-10 shrink-0 rounded-lg border px-3 text-sm ${active ? "border-ink bg-ink font-bold text-paper" : "border-line bg-white text-ink"}`;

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

  return (
    <div className="fixed inset-0 z-40 flex items-end justify-center bg-black/40 md:items-center" onClick={close}>
      <div
        role="dialog"
        aria-label="Suodattimet"
        onClick={(e) => e.stopPropagation()}
        className="max-h-[85vh] w-full space-y-4 overflow-y-auto rounded-t-2xl bg-paper p-4 text-ink pb-[calc(1rem+env(safe-area-inset-bottom))] md:max-w-md md:rounded-2xl"
      >
        <div className="mx-auto h-1 w-10 rounded-full bg-line md:hidden" />
        <h2 className="text-lg font-bold">Suodata</h2>
        <Field label="Ikäluokka (syntymävuosi)">
          <div className="flex flex-wrap gap-2">
            {birthYears.map((y) => (
              <button key={y} className={opt(filters.birthYear === y)} onClick={() => set({ birthYear: filters.birthYear === y ? undefined : y })}>{y}</button>
            ))}
          </div>
        </Field>
        <Field label="Joukkue">
          <div className="flex gap-2">
            {(["P", "T"] as const).map((g) => (
              <button key={g} className={opt(filters.gender === g)} onClick={() => set({ gender: filters.gender === g ? undefined : g })}>{g === "P" ? "Pojat" : "Tytöt"}</button>
            ))}
          </div>
        </Field>
        <Field label="Kotikaupunki ja etäisyys (linnuntietä)">
          <input
            list="places"
            value={homeText ?? filters.home ?? ""}
            onChange={(e) => onHome(e.target.value)}
            placeholder="Esim. Jyväskylä"
            autoComplete="off"
            className="h-11 w-full rounded-lg border border-line bg-white px-3 text-base text-ink"
          />
          <datalist id="places">{PLACE_NAMES.map((n) => <option key={n} value={n} />)}</datalist>
          {homeText && !filters.home && <p className="mt-1 text-xs text-flag">Valitse paikkakunta listasta.</p>}
          {filters.home && <p className="mt-1 text-xs text-muted">Kotikaupunki muistetaan tällä laitteella.</p>}
          {filters.home && (
            <div className="mt-2 flex flex-wrap gap-2">
              {KMS.map((k) => <button key={k} className={opt(filters.km === k)} onClick={() => set({ km: k })}>≤ {k} km</button>)}
              <button className={opt(!filters.km)} onClick={() => set({ km: undefined })}>Ei rajaa</button>
            </div>
          )}
        </Field>
        <Field label="Alue">
          <div className="flex flex-wrap gap-2">
            <button className={opt(!filters.area)} onClick={() => setArea(undefined)}>Koko Suomi</button>
            {(Object.keys(AREAS) as AreaId[]).map((a) => (
              <button key={a} className={opt(filters.area === a)} onClick={() => setArea(filters.area === a ? undefined : a)}>{AREAS[a].label}</button>
            ))}
          </div>
        </Field>
        <Field label="Maakunta">
          <select value={filters.region ?? ""} onChange={(e) => set({ region: e.target.value || undefined })} className="h-11 w-full rounded-lg border border-line bg-white px-3 text-base text-ink">
            <option value="">{filters.area ? `Koko ${AREAS[filters.area].label}` : "Koko Suomi"}</option>
            {areaRegions.map((r) => <option key={r}>{r}</option>)}
          </select>
        </Field>
        <Field label="Kuukausi">
          <div className="flex flex-wrap gap-2">
            {months.map((m) => (
              <button key={m.value} className={opt(filters.month === m.value)} onClick={() => set({ month: filters.month === m.value ? undefined : m.value })}>{m.label}</button>
            ))}
          </div>
        </Field>
        <div className="flex gap-2 pt-2">
          <button onClick={() => { setHomeText(""); saveHome(undefined); set({ q: undefined, openOnly: undefined, surface: undefined, birthYear: undefined, gender: undefined, area: undefined, region: undefined, home: undefined, km: undefined, month: undefined }); }} className="h-12 flex-1 rounded-lg border border-line bg-white font-medium">Tyhjennä</button>
          <button onClick={close} className="h-12 flex-1 rounded-lg bg-ink font-bold text-paper">Näytä {shownCount}</button>
        </div>
      </div>
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <p className="mb-1.5 font-mono text-xs uppercase tracking-wider text-muted">{label}</p>
      {children}
    </div>
  );
}
