"use client";
import type { ClientRow } from "@/lib/clientRow";
import { downloadIcs } from "@/lib/ics";

/** Tournament page actions; the registration button is a sticky bottom bar on phones (thumb-reachable). */
/** Button falls back: registration form → tournament site → first source (so every tournament has one). */
export function ActionBar({ row, sourceUrl }: { row: ClientRow; sourceUrl?: string }) {
  const e = row.edition;
  return (
    <>
      <button onClick={() => downloadIcs([row], `${row.id}.ics`)} className="h-11 rounded-lg border border-line bg-white px-3 text-sm font-medium text-ink">📅 Lisää kalenteriin</button>
      {(e.registration_url || e.official_url || sourceUrl) && (
        <div className="fixed inset-x-0 bottom-0 z-30 border-t border-ink-2 bg-ink/95 p-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] backdrop-blur md:static md:mt-4 md:border-0 md:bg-transparent md:p-0">
          <div className="mx-auto flex max-w-5xl">
            {e.registration_url ? (
              <a href={e.registration_url} target="_blank" rel="noopener noreferrer" className="flex h-12 flex-1 items-center justify-center rounded-lg bg-accent font-bold text-ink">
                Ilmoittaudu →
              </a>
            ) : e.official_url ? (
              <a href={e.official_url} target="_blank" rel="noopener noreferrer" className="flex h-12 flex-1 items-center justify-center rounded-lg bg-ink-2 font-bold text-paper">
                Turnauksen sivut →
              </a>
            ) : (
              <a href={sourceUrl} target="_blank" rel="noopener noreferrer" className="flex h-12 flex-1 items-center justify-center rounded-lg bg-ink-2 font-bold text-paper">
                Lähde →
              </a>
            )}
          </div>
        </div>
      )}
    </>
  );
}
