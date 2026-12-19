"use client";
import type { ClientRow } from "@/lib/clientRow";
import { downloadIcs } from "@/lib/ics";

/** Tournament page actions; the registration button is a sticky bottom bar on phones (thumb-reachable). */
export function ActionBar({ row }: { row: ClientRow }) {
  const e = row.edition;
  return (
    <>
      <button onClick={() => downloadIcs([row], `${row.id}.ics`)} className="h-10 rounded-xl border border-slate-300 bg-white px-3 text-sm">📅 Lisää kalenteriin</button>
      {(e.registration_url || e.official_url) && (
        <div className="fixed inset-x-0 bottom-0 z-30 border-t border-slate-200 bg-white/95 p-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] backdrop-blur md:static md:mt-4 md:border-0 md:bg-transparent md:p-0">
          <div className="mx-auto flex max-w-5xl">
            {e.registration_url ? (
              <a href={e.registration_url} target="_blank" rel="noopener noreferrer" className="flex h-12 flex-1 items-center justify-center rounded-xl bg-emerald-700 font-medium text-white">
                Ilmoittaudu →
              </a>
            ) : (
              <a href={e.official_url!} target="_blank" rel="noopener noreferrer" className="flex h-12 flex-1 items-center justify-center rounded-xl bg-slate-800 font-medium text-white">
                Turnauksen sivut →
              </a>
            )}
          </div>
        </div>
      )}
    </>
  );
}
