"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import type { ClientRow } from "@/lib/clientRow";
import { AREAS, PLACE_NAMES, coordsOf, kmBetween, type AreaId } from "@/lib/geo";
import { applyFilters, filtersFromParams, filtersToParams, type Filters } from "@/lib/logic";
import { TournamentList } from "./TournamentList";

type Props = { rows: ClientRow[]; today: string; regions: string[] };

const KMS = [50, 100, 200, 300];
/** The home town is the one thing saved on the device (owner decision 2026-12-19); everything else lives in the URL. */
const HOME_KEY = "turnauskalenteri:koti";
function saveHome(home: string | undefined) {
  try {
    if (home) localStorage.setItem(HOME_KEY, home);
    else localStorage.removeItem(HOME_KEY);
  } catch {
    // storage blocked (private mode): the URL still works
  }
}
const MONTHS = ["tammi", "helmi", "maalis", "huhti", "touko", "kesä", "heinä", "elo", "syys", "loka", "marras", "joulu"];

/** Filters live in the URL (nothing is stored on the device), so a filtered view can be bookmarked or shared. */
export function TournamentBrowser({ rows, today, regions }: Props) {
  const filters = filtersFromParams(useSearchParams());
  const [sheet, setSheet] = useState(false);
  // null = show the active home town; a string = what the user is typing.
  const [homeText, setHomeText] = useState<string | null>(null);
  const set = (patch: Partial<Filters>) => {
    const qs = filtersToParams({ ...filters, ...patch }).toString();
    window.history.replaceState(null, "", qs ? `?${qs}` : window.location.pathname);
  };
  const shown = useMemo(() => applyFilters(rows, filters, today), [rows, today, filters.q, filters.openOnly, filters.surface, filters.month, filters.birthYear, filters.gender, filters.region, filters.area, filters.home, filters.km]); // eslint-disable-line react-hooks/exhaustive-deps
  // How many more a wider distance limit would show (next step, or no limit after the last one).
  const nextKm = filters.km ? KMS.find((k) => k > filters.km!) : undefined;
  const hiddenByKm = useMemo(
    () => (filters.home && filters.km ? applyFilters(rows, { ...filters, km: nextKm }, today).length - shown.length : 0),
    [rows, today, shown, nextKm, filters.home, filters.km], // eslint-disable-line react-hooks/exhaustive-deps
  );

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
  // Month headers stick just below the (variable-height) filter bar.
  const barRef = useRef<HTMLDivElement>(null);
  const [barH, setBarH] = useState(0);
  useEffect(() => {
    const el = barRef.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setBarH(el.offsetHeight));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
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
  // Restore the saved home town once, unless the link already names one (a shared or bookmarked view wins).
  useEffect(() => {
    if (filters.home) return;
    let saved: string | null = null;
    try {
      saved = localStorage.getItem(HOME_KEY);
    } catch {
      return;
    }
    if (saved && coordsOf(saved)) set({ home: saved });
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // chip: on the dark page; opt: inside the paper-coloured filter sheet.
  const chip = (active: boolean) =>
    `h-9 shrink-0 rounded-lg px-3 text-sm ${active ? "bg-accent font-bold text-ink" : "bg-ink-2 text-paper"}`;
  const opt = (active: boolean) =>
    `h-10 shrink-0 rounded-lg border px-3 text-sm ${active ? "border-ink bg-ink font-bold text-paper" : "border-line bg-white text-ink"}`;

  return (
    <div>
      <div ref={barRef} className="sticky top-0 z-20 -mx-4 space-y-2 bg-ink px-4 pb-2 pt-3">
        <div className="flex gap-2">
          <div className="relative min-w-0 flex-1">
          <input
            type="search"
            aria-label="Hae turnausta tai kaupunkia"
            value={filters.q ?? ""}
            onChange={(e) => set({ q: e.target.value || undefined })}
            placeholder="Hae turnausta"
            enterKeyHint="search"
            className={`h-11 w-full rounded-lg bg-ink-2 pl-3 pr-11 text-base text-paper placeholder:text-line focus:outline-2 focus:outline-accent [&::-webkit-search-cancel-button]:hidden ${filters.q ? "outline-2 outline-accent" : ""}`}
          />
          {filters.q && (
            <button onClick={() => set({ q: undefined })} aria-label="Tyhjennä haku" className="absolute inset-y-0 right-0 flex w-11 items-center justify-center text-accent">
              <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M6 6l12 12M18 6 6 18" /></svg>
            </button>
          )}
          </div>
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
        {shown.length} turnausta{filters.home && filters.km ? ` · ${filters.home} ≤ ${filters.km} km` : ""}
        {filters.q && (
          <>
            {" · "}haku &quot;{filters.q}&quot;{" "}
            <button onClick={() => set({ q: undefined })} className="ml-1 inline-flex min-h-8 items-center rounded border border-accent px-2 normal-case tracking-normal text-accent">Poista haku</button>
          </>
        )}
      </p>
      {hiddenByKm > 0 && (
        <button onClick={() => set({ km: nextKm })} className="mb-3 flex min-h-11 w-full items-center justify-between rounded-lg border border-dashed border-accent px-3 text-left text-sm text-accent">
          <span>+{hiddenByKm} turnausta, jos raja on {nextKm ? `${nextKm} km` : "pois"}</span>
          <span aria-hidden="true">→</span>
        </button>
      )}
      <TournamentList rows={shown} today={today} kmOf={(r) => kmBetween(filters.home, r.city)} stickyTop={barH} />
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
