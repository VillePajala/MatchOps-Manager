import type { Filters } from "@/lib/filters";

type Props = { filters: Filters; set: (patch: Partial<Filters>) => void; extra: number; openSheet: () => void };

// chip: a quick filter on the dark page.
const chip = (active: boolean) =>
  `h-9 shrink-0 rounded-lg px-3 text-sm ${active ? "bg-accent font-bold text-ink" : "bg-ink-2 text-paper"}`;

/** Search field, the filter-sheet button and the quick filter chips. */
export function SearchBar({ filters, set, extra, openSheet }: Props) {
  return (
    <>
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
        <button onClick={openSheet} className="h-11 shrink-0 rounded-lg bg-accent px-3 text-sm font-bold text-ink">
          Suodata{extra ? ` (${extra})` : ""}
        </button>
      </div>
      <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none]">
        <button className={chip(!!filters.home)} onClick={openSheet}>
          {filters.home ? `${filters.home}${filters.km ? ` ≤ ${filters.km} km` : ""}` : "Kotikaupunki"}
        </button>
        <button className={chip(!!filters.openOnly)} onClick={() => set({ openOnly: !filters.openOnly || undefined })}>Ilmo auki</button>
        <button className={chip(filters.surface === "indoor")} onClick={() => set({ surface: filters.surface === "indoor" ? undefined : "indoor" })}>Halli</button>
        <button className={chip(filters.surface === "outdoor")} onClick={() => set({ surface: filters.surface === "outdoor" ? undefined : "outdoor" })}>Ulkona</button>
      </div>
    </>
  );
}
