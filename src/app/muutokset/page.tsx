import type { Metadata } from "next";
import { loadChanges } from "@/lib/data";
import { ChangeLog } from "@/features/changes/ChangeLog";

export const revalidate = 3600;
export const metadata: Metadata = { title: "Muutokset – Turnauskalenteri" };

export default async function ChangesPage() {
  return <ChangeLog changes={await loadChanges()} />;
}
