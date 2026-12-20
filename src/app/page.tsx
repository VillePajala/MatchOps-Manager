import { Suspense } from "react";
import { Browser } from "@/features/browse/Browser";
import { WeekSummary } from "@/features/changes/WeekSummary";
import { TournamentList } from "@/components/tournament/TournamentList";
import { PageTitle } from "@/components/ui/Text";
import { toClientRow } from "@/lib/clientRow";
import { loadChanges, loadTournaments } from "@/lib/data";
import { toRows } from "@/lib/logic";
import { latestChangeDates } from "@/lib/saved";
import { todayHelsinki } from "@/lib/dates";

export const revalidate = 3600;

export default async function Home() {
  const today = todayHelsinki();
  const rows = toRows(await loadTournaments(), today).map(toClientRow);
  const changes = await loadChanges();
  const regions = [...new Set(rows.map((r) => r.region).filter((r): r is string => !!r))].sort((a, b) => a.localeCompare(b, "fi"));
  return (
    <div>
      <PageTitle>Valitse seuraava turnaus</PageTitle>
      <p className="mt-1 text-small text-line">Ikäluokat, päivämäärät, hinnat ja ilmoittautumislinkit. Tallenna suodatettu näkymä kirjanmerkiksi.</p>
      <WeekSummary changes={changes} today={today} />
      <Suspense
        fallback={
          <div className="mt-28">
            <TournamentList rows={rows} today={today} />
          </div>
        }
      >
        <Browser rows={rows} today={today} regions={regions} latestChanges={latestChangeDates(changes)} />
      </Suspense>
    </div>
  );
}
