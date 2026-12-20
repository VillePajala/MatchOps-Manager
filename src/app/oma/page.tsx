import type { Metadata } from "next";
import { MyList } from "@/features/mylist/MyList";
import { toClientRow } from "@/lib/clientRow";
import { loadChanges, loadTournaments } from "@/lib/data";
import { todayHelsinki } from "@/lib/dates";
import { toRows } from "@/lib/logic";

export const revalidate = 3600;
export const metadata: Metadata = { title: "Oma lista", robots: { index: false } };

export default async function OwnListPage() {
  const today = todayHelsinki();
  const rows = toRows(await loadTournaments(), today).map(toClientRow);
  return <MyList rows={rows} changes={await loadChanges()} today={today} />;
}
