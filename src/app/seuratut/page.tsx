import { FollowedView } from "@/components/FollowedView";
import { toClientRow } from "@/lib/clientRow";
import { loadTournaments } from "@/lib/data";
import { todayHelsinki, toRows } from "@/lib/logic";

export const revalidate = 3600;
export const metadata = { title: "Seuratut turnaukset – Turnauskalenteri" };

export default async function FollowedPage({ searchParams }: { searchParams: Promise<{ jaa?: string }> }) {
  const { jaa } = await searchParams;
  const today = todayHelsinki();
  const rows = toRows(await loadTournaments(), today).map(toClientRow);
  const sharedIds = (jaa ?? "").split(",").filter((s) => /^[a-z0-9-]+$/.test(s)).slice(0, 100);
  return (
    <div>
      <h1 className="mb-4 text-xl font-bold md:text-2xl">Seuratut</h1>
      <FollowedView rows={rows} today={today} sharedIds={sharedIds} />
    </div>
  );
}
