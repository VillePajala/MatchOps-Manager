import { notFound } from "next/navigation";
import { loadTournaments } from "@/lib/data";
import { todayHelsinki } from "@/lib/dates";
import { TournamentView } from "@/features/tournament/TournamentView";

export const revalidate = 3600;

export default async function TournamentPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const tournament = (await loadTournaments()).find((s) => s.id === id);
  if (!tournament) notFound();
  return <TournamentView tournament={tournament} today={todayHelsinki()} />;
}
