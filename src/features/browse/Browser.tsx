"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import type { ClientRow } from "@/lib/clientRow";
import { coordsOf, kmBetween } from "@/lib/geo";
import { applyFilters, filtersFromParams, filtersToParams, type Filters } from "@/lib/filters";
import { TournamentList } from "@/components/tournament/TournamentList";
import { FilterSheet, KMS } from "./FilterSheet";
import { loadHome } from "./homeTown";
import { SearchBar } from "./SearchBar";

type Props = { rows: ClientRow[]; today: string; regions: string[] };

/** Filters live in the URL (nothing is stored on the device), so a filtered view can be bookmarked or shared. */
export function Browser({ rows, today, regions }: Props) {
  const filters = filtersFromParams(useSearchParams());
  const [sheet, setSheet] = useState(false);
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
  const extra = [filters.birthYear, filters.gender, filters.area, filters.region, filters.home, filters.month].filter(Boolean).length;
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
  // Restore the saved home town once, unless the link already names one (a shared or bookmarked view wins).
  useEffect(() => {
    if (filters.home) return;
    const saved = loadHome();
    if (saved && coordsOf(saved)) set({ home: saved });
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div>
      <div ref={barRef} className="sticky top-0 z-20 -mx-4 space-y-2 bg-ink px-4 pb-2 pt-3">
        <SearchBar filters={filters} set={set} extra={extra} openSheet={() => setSheet(true)} />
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
        <FilterSheet
          filters={filters} set={set} today={today} regions={regions} shownCount={shown.length}
          homeText={homeText} setHomeText={setHomeText} close={() => setSheet(false)}
        />
      )}
    </div>
  );
}
