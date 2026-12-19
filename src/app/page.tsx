import { Suspense } from "react";
import { TournamentBrowser } from "@/components/TournamentBrowser";
import { TournamentCard } from "@/components/TournamentCard";
import { toClientRow } from "@/lib/clientRow";
import { loadChanges, loadTournaments } from "@/lib/data";
import { WeekSummary } from "@/components/WeekSummary";
import { todayHelsinki, toRows } from "@/lib/logic";

export const revalidate = 3600;

export default async function Home() {
  const today = todayHelsinki();
  const rows = toRows(await loadTournaments(), today).map(toClientRow);
  const changes = await loadChanges();
  const regions = [...new Set(rows.map((r) => r.region).filter((r): r is string => !!r))].sort((a, b) => a.localeCompare(b, "fi"));
  return (
    <div>
      <h1 className="text-3xl font-bold leading-tight md:text-4xl">Valitse seuraava turnaus</h1>
      <p className="mt-1 text-sm text-line">Ikäluokat, päivämäärät, hinnat ja ilmoittautumislinkit. Tallenna suodatettu näkymä kirjanmerkiksi.</p>
      <WeekSummary changes={changes} today={today} />
      <Suspense
        fallback={
          <ul className="mt-28 space-y-2.5">
            {rows.map((r) => <TournamentCard key={r.id} row={r} today={today} />)}
          </ul>
        }
      >
        <TournamentBrowser rows={rows} today={today} regions={regions} />
      </Suspense>
    </div>
  );
}
