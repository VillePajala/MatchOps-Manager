"use client";
import { useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import type { ClientRow } from "@/lib/clientRow";
import { AREAS, PLACE_NAMES, coordsOf, kmBetween, type AreaId } from "@/lib/geo";
import { applyFilters, filtersFromParams, filtersToParams, type Filters } from "@/lib/logic";
import { TournamentCard } from "./TournamentCard";

type Props = { rows: ClientRow[]; today: string; regions: string[] };

const KMS = [25, 50, 100, 200];
const MONTHS = ["tammi", "helmi", "maalis", "huhti", "touko", "kesä", "heinä", "elo", "syys", "loka", "marras", "joulu"];

/** Filters live in the URL (nothing is stored on the device), so a filtered view can be bookmarked or shared. */
export function TournamentBrowser({ rows, today, regions }: Props) {
  const filters = filtersFromParams(useSearchParams());
  const [sheet, setSheet] = useState(false);
  const [homeText, setHomeText] = useState(filters.home ?? "");
  const set = (patch: Partial<Filters>) => {
    const qs = filtersToParams({ ...filters, ...patch }).toString();
    window.history.replaceState(null, "", qs ? `?${qs}` : window.location.pathname);
  };
  const shown = useMemo(() => applyFilters(rows, filters, today), [rows, today, filters.q, filters.openOnly, filters.surface, filters.month, filters.birthYear, filters.gender, filters.region, filters.area, filters.home, filters.km]); // eslint-disable-line react-hooks/exhaustive-deps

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
  const extra = [filters.birthYear, filters.gender, filters.area, filters.region, filters.home, filters.month].filter(Boolean).length;
  const areaRegions = filters.area ? regions.filter((r) => (AREAS[filters.area!].regions as readonly string[]).includes(r)) : regions;
  const setArea = (area: AreaId | undefined) =>
    set({ area, region: area && filters.region && !(AREAS[area].regions as readonly string[]).includes(filters.region) ? undefined : filters.region });
  const onHome = (text: string) => {
    setHomeText(text);
    if (!text) set({ home: undefined });
    else if (coordsOf(text)) set({ home: text, km: filters.km ?? 100 });
  };

  // chip: on the dark page; opt: inside the paper-coloured filter sheet.
  const chip = (active: boolean) =>
    `h-9 shrink-0 rounded-lg px-3 text-sm ${active ? "bg-accent font-bold text-ink" : "bg-ink-2 text-paper"}`;
  const opt = (active: boolean) =>
    `h-10 shrink-0 rounded-lg border px-3 text-sm ${active ? "border-ink bg-ink font-bold text-paper" : "border-line bg-white text-ink"}`;

  return (
    <div>
      <div className="sticky top-0 z-20 -mx-4 space-y-2 bg-ink/95 px-4 pb-2 pt-3 backdrop-blur">
        <div className="flex gap-2">
          <input
            type="search"
            value={filters.q ?? ""}
            onChange={(e) => set({ q: e.target.value || undefined })}
            placeholder="Hae turnausta tai kaupunkia"
            enterKeyHint="search"
            className="h-11 min-w-0 flex-1 rounded-lg bg-ink-2 px-3 text-base text-paper placeholder:text-line focus:outline-2 focus:outline-accent"
          />
          <button onClick={() => setSheet(true)} className="h-11 shrink-0 rounded-lg bg-accent px-3 text-sm font-bold text-ink">
            Suodata{extra ? ` (${extra})` : ""}
          </button>
        </div>
        <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none]">
          <button className={chip(!!filters.home)} onClick={() => setSheet(true)}>
            {filters.home ? `${filters.home}${filters.km ? ` ≤ ${filters.km} km` : ""}` : "Kotikaupunki"}
          </button>
          <button className={chip(!!filters.openOnly)} onClick={() => set({ openOnly: !filters.openOnly || undefined })}>Ilmo auki</button>
          <button className={chip(filters.surface === "indoor")} onClick={() => set({ surface: filters.surface === "indoor" ? undefined : "indoor" })}>Halli</button>
          <button className={chip(filters.surface === "outdoor")} onClick={() => set({ surface: filters.surface === "outdoor" ? undefined : "outdoor" })}>Ulkona</button>
        </div>
      </div>

      <p className="mb-2 mt-1 font-mono text-xs uppercase tracking-widest text-line">
        {shown.length} turnausta
      </p>
      <ul className="space-y-2.5">
        {shown.map((r) => <TournamentCard key={r.id} row={r} today={today} km={kmBetween(filters.home, r.city)} />)}
      </ul>
      {shown.length === 0 && <p className="py-10 text-center text-line">Ei turnauksia näillä ehdoilla.</p>}

      {sheet && (
        <div className="fixed inset-0 z-40 flex items-end justify-center bg-black/40 md:items-center" onClick={() => setSheet(false)}>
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
                value={homeText}
                onChange={(e) => onHome(e.target.value)}
                placeholder="Esim. Jyväskylä"
                autoComplete="off"
                className="h-11 w-full rounded-lg border border-line bg-white px-3 text-base text-ink"
              />
              <datalist id="places">{PLACE_NAMES.map((n) => <option key={n} value={n} />)}</datalist>
              {homeText && !filters.home && <p className="mt-1 text-xs text-flag">Valitse paikkakunta listasta.</p>}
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
              <button onClick={() => { setHomeText(""); set({ birthYear: undefined, gender: undefined, area: undefined, region: undefined, home: undefined, km: undefined, month: undefined }); }} className="h-12 flex-1 rounded-lg border border-line bg-white font-medium">Tyhjennä</button>
              <button onClick={() => setSheet(false)} className="h-12 flex-1 rounded-lg bg-ink font-bold text-paper">Näytä {shown.length}</button>
            </div>
          </div>
        </div>
      )}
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
