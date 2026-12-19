"use client";
import { useMemo, useState } from "react";
import Link from "next/link";
import type { ClientRow } from "@/lib/clientRow";
import { applyFilters, type Filters } from "@/lib/logic";
import { useHydrated, useUserData } from "@/lib/store";
import { TournamentCard } from "./TournamentCard";

type Props = { rows: ClientRow[]; today: string; regions: string[] };

const MONTHS = ["tammi", "helmi", "maalis", "huhti", "touko", "kesä", "heinä", "elo", "syys", "loka", "marras", "joulu"];

export function TournamentBrowser({ rows, today, regions }: Props) {
  const { team } = useUserData();
  const hydrated = useHydrated();
  const [q, setQ] = useState("");
  const [teamOn, setTeamOn] = useState<boolean | null>(null); // null = follow team setting
  const [own, setOwn] = useState<Pick<Filters, "birthYear" | "gender" | "region" | "month">>({});
  const [openOnly, setOpenOnly] = useState(false);
  const [surface, setSurface] = useState<Filters["surface"]>();
  const [sheet, setSheet] = useState(false);

  const hasTeam = !!(team.birthYear || team.gender || team.region);
  const useTeam = hydrated && hasTeam && (teamOn ?? team.useAsFilter);
  const filters: Filters = {
    q,
    openOnly,
    surface,
    month: own.month,
    birthYear: own.birthYear ?? (useTeam ? team.birthYear : undefined),
    gender: own.gender ?? (useTeam ? team.gender : undefined),
    region: own.region ?? (useTeam ? team.region : undefined),
  };
  const shown = useMemo(() => applyFilters(rows, filters, today), [rows, today, filters.q, filters.openOnly, filters.surface, filters.month, filters.birthYear, filters.gender, filters.region]); // eslint-disable-line react-hooks/exhaustive-deps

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
  const extra = [own.birthYear, own.gender, own.region, own.month].filter(Boolean).length;

  const chip = (active: boolean) =>
    `shrink-0 rounded-full border px-3 py-1.5 text-sm ${active ? "border-emerald-700 bg-emerald-700 text-white" : "border-slate-300 bg-white text-slate-700"}`;
  const teamLabel = [team.gender && team.birthYear ? `${team.gender}${team.birthYear}` : team.birthYear ?? team.gender, team.region].filter(Boolean).join(" · ");

  return (
    <div>
      <div className="sticky top-0 z-20 -mx-4 space-y-2 bg-slate-50/95 px-4 pb-2 pt-3 backdrop-blur">
        <div className="flex gap-2">
          <input
            type="search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Hae turnausta tai paikkakuntaa"
            enterKeyHint="search"
            className="h-11 min-w-0 flex-1 rounded-xl border border-slate-300 bg-white px-3 text-base"
          />
          <button onClick={() => setSheet(true)} className="h-11 shrink-0 rounded-xl border border-slate-300 bg-white px-3 text-sm font-medium">
            Suodata{extra ? ` (${extra})` : ""}
          </button>
        </div>
        <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none]">
          {hydrated && hasTeam ? (
            <button className={chip(useTeam)} onClick={() => setTeamOn(!useTeam)}>
              👕 {team.name || teamLabel || "Oma joukkue"}
            </button>
          ) : (
            <Link href="/joukkue" className={chip(false)}>👕 Aseta oma joukkue</Link>
          )}
          <button className={chip(openOnly)} onClick={() => setOpenOnly(!openOnly)}>Ilmo auki</button>
          <button className={chip(surface === "indoor")} onClick={() => setSurface(surface === "indoor" ? undefined : "indoor")}>Halli</button>
          <button className={chip(surface === "outdoor")} onClick={() => setSurface(surface === "outdoor" ? undefined : "outdoor")}>Ulkona</button>
        </div>
      </div>

      <p className="mb-2 mt-1 text-sm text-slate-500">
        {shown.length} turnausta{useTeam && teamLabel ? ` joukkueelle ${teamLabel}` : ""}
      </p>
      <ul className="space-y-2">
        {shown.map((r) => <TournamentCard key={r.id} row={r} today={today} />)}
      </ul>
      {shown.length === 0 && <p className="py-10 text-center text-slate-500">Ei turnauksia näillä ehdoilla.</p>}

      {sheet && (
        <div className="fixed inset-0 z-40 flex items-end justify-center bg-black/40 md:items-center" onClick={() => setSheet(false)}>
          <div
            role="dialog"
            aria-label="Suodattimet"
            onClick={(e) => e.stopPropagation()}
            className="max-h-[85vh] w-full space-y-4 overflow-y-auto rounded-t-2xl bg-white p-4 pb-[calc(1rem+env(safe-area-inset-bottom))] md:max-w-md md:rounded-2xl"
          >
            <div className="mx-auto h-1 w-10 rounded-full bg-slate-300 md:hidden" />
            <h2 className="text-lg font-semibold">Suodata</h2>
            <Field label="Ikäluokka (syntymävuosi)">
              <div className="flex flex-wrap gap-2">
                {birthYears.map((y) => (
                  <button key={y} className={chip(filters.birthYear === y)} onClick={() => setOwn({ ...own, birthYear: own.birthYear === y ? undefined : y })}>{y}</button>
                ))}
              </div>
            </Field>
            <Field label="Joukkue">
              <div className="flex gap-2">
                {(["P", "T"] as const).map((g) => (
                  <button key={g} className={chip(filters.gender === g)} onClick={() => setOwn({ ...own, gender: own.gender === g ? undefined : g })}>{g === "P" ? "Pojat" : "Tytöt"}</button>
                ))}
              </div>
            </Field>
            <Field label="Maakunta">
              <select value={filters.region ?? ""} onChange={(e) => setOwn({ ...own, region: e.target.value || undefined })} className="h-11 w-full rounded-xl border border-slate-300 bg-white px-3 text-base">
                <option value="">Koko Suomi</option>
                {regions.map((r) => <option key={r}>{r}</option>)}
              </select>
            </Field>
            <Field label="Kuukausi">
              <div className="flex flex-wrap gap-2">
                {months.map((m) => (
                  <button key={m.value} className={chip(own.month === m.value)} onClick={() => setOwn({ ...own, month: own.month === m.value ? undefined : m.value })}>{m.label}</button>
                ))}
              </div>
            </Field>
            <div className="flex gap-2 pt-2">
              <button onClick={() => { setOwn({}); setTeamOn(false); }} className="h-12 flex-1 rounded-xl border border-slate-300 font-medium">Tyhjennä</button>
              <button onClick={() => setSheet(false)} className="h-12 flex-1 rounded-xl bg-emerald-700 font-medium text-white">Näytä {shown.length}</button>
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
      <p className="mb-1.5 text-sm font-medium text-slate-600">{label}</p>
      {children}
    </div>
  );
}
