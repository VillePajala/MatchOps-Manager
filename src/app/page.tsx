import { TournamentBrowser } from "@/components/TournamentBrowser";
import { toClientRow } from "@/lib/clientRow";
import { loadTournaments } from "@/lib/data";
import { todayHelsinki, toRows } from "@/lib/logic";

export const revalidate = 3600;

export default async function Home() {
  const today = todayHelsinki();
  const rows = toRows(await loadTournaments(), today).map(toClientRow);
  const regions = [...new Set(rows.map((r) => r.region).filter((r): r is string => !!r))].sort((a, b) => a.localeCompare(b, "fi"));
  return (
    <div>
      <h1 className="text-xl font-bold md:text-2xl">Jalkapalloturnaukset</h1>
      <p className="text-sm text-slate-600">Ikäluokat, päivämäärät, hinnat ja ilmoittautumislinkit. Seuraa ★ kiinnostavia.</p>
      <TournamentBrowser rows={rows} today={today} regions={regions} />
    </div>
  );
}
