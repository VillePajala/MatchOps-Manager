import { TeamForm } from "@/components/TeamForm";
import { loadTournaments } from "@/lib/data";
import { todayHelsinki } from "@/lib/logic";

export const metadata = { title: "Oma joukkue – Turnauskalenteri" };

export default async function TeamPage() {
  const regions = [...new Set((await loadTournaments()).map((t) => t.region).filter((r): r is string => !!r))].sort((a, b) => a.localeCompare(b, "fi"));
  return (
    <div className="max-w-md">
      <h1 className="text-xl font-bold md:text-2xl">Oma joukkue</h1>
      <p className="mb-5 text-sm text-slate-600">Kerro joukkueesi tiedot, niin näet suoraan sopivat turnaukset.</p>
      <TeamForm regions={regions} thisYear={Number(todayHelsinki().slice(0, 4))} />
    </div>
  );
}
