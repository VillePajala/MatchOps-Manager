"use client";
import Link from "next/link";
import { setTeam, useHydrated, useUserData } from "@/lib/store";

export function TeamForm({ regions, thisYear }: { regions: string[]; thisYear: number }) {
  const { team } = useUserData();
  const hydrated = useHydrated();
  if (!hydrated) return null;
  const years = Array.from({ length: 14 }, (_, i) => thisYear - 6 - i);
  const input = "h-12 w-full rounded-xl border border-slate-300 bg-white px-3 text-base";
  const chip = (a: boolean) => `h-11 flex-1 rounded-xl border text-base ${a ? "border-emerald-700 bg-emerald-700 text-white" : "border-slate-300 bg-white"}`;
  return (
    <div className="space-y-5">
      <label className="block">
        <span className="mb-1 block text-sm font-medium text-slate-600">Joukkueen nimi</span>
        <input className={input} defaultValue={team.name} onBlur={(e) => setTeam({ ...team, name: e.target.value })} placeholder="esim. FC Esimerkki P2015" />
      </label>
      <div>
        <span className="mb-1 block text-sm font-medium text-slate-600">Pojat vai tytöt</span>
        <div className="flex gap-2">
          {(["P", "T"] as const).map((g) => (
            <button key={g} className={chip(team.gender === g)} onClick={() => setTeam({ ...team, gender: team.gender === g ? undefined : g })}>{g === "P" ? "Pojat" : "Tytöt"}</button>
          ))}
        </div>
      </div>
      <label className="block">
        <span className="mb-1 block text-sm font-medium text-slate-600">Syntymävuosi</span>
        <select className={input} value={team.birthYear ?? ""} onChange={(e) => setTeam({ ...team, birthYear: e.target.value ? Number(e.target.value) : undefined })}>
          <option value="">Valitse</option>
          {years.map((y) => <option key={y}>{y}</option>)}
        </select>
      </label>
      <label className="block">
        <span className="mb-1 block text-sm font-medium text-slate-600">Kotimaakunta</span>
        <select className={input} value={team.region ?? ""} onChange={(e) => setTeam({ ...team, region: e.target.value || undefined })}>
          <option value="">Koko Suomi</option>
          {regions.map((r) => <option key={r}>{r}</option>)}
        </select>
      </label>
      <label className="flex min-h-11 items-center gap-3">
        <input type="checkbox" className="h-5 w-5" checked={team.useAsFilter} onChange={(e) => setTeam({ ...team, useAsFilter: e.target.checked })} />
        <span>Näytä oletuksena vain tälle joukkueelle sopivat turnaukset</span>
      </label>
      <p className="text-sm text-slate-500">Tiedot tallentuvat vain tähän laitteeseen. Kirjautuminen ja synkronointi tulevat myöhemmin.</p>
      <Link href="/" className="flex h-12 items-center justify-center rounded-xl bg-emerald-700 font-medium text-white">Näytä sopivat turnaukset</Link>
    </div>
  );
}
