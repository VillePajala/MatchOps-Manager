"use client";
import type { ClientRow } from "@/lib/clientRow";
import { downloadIcs } from "@/lib/ics";

/**
 * Tournament page actions. Secondary row: calendar + tournament site. Primary (sticky on phones,
 * thumb-reachable): registration form → tournament site → first source, so every tournament has one.
 */
export function ActionBar({ row, sourceUrl }: { row: ClientRow; sourceUrl?: string }) {
  const e = row.edition;
  const primary = e.registration_url
    ? { href: e.registration_url, label: "Ilmoittaudu →", cls: "bg-accent text-ink" }
    : e.official_url
      ? { href: e.official_url, label: "Turnauksen sivut →", cls: "bg-accent text-ink" }
      : sourceUrl
        ? { href: sourceUrl, label: "Lähde →", cls: "bg-ink-2 text-paper" }
        : null;
  const siteButton = e.registration_url && e.official_url && e.official_url !== e.registration_url;
  const secondary = "flex h-11 min-w-0 flex-1 items-center justify-center gap-1.5 whitespace-nowrap rounded-lg border border-line bg-white px-2 text-sm font-medium text-ink";
  return (
    <>
      <div className="flex gap-2">
        <button onClick={() => downloadIcs([row], `${row.id}.ics`)} className={secondary}>Lisää kalenteriin</button>
        {siteButton && (
          <a href={e.official_url!} target="_blank" rel="noopener noreferrer" className={secondary}>Turnauksen sivut ↗</a>
        )}
      </div>
      {primary && (
        <div className="fixed inset-x-0 bottom-0 z-30 border-t border-ink-2 bg-ink/95 p-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] backdrop-blur md:static md:mt-4 md:border-0 md:bg-transparent md:p-0">
          <div className="mx-auto flex max-w-5xl">
            <a href={primary.href} target="_blank" rel="noopener noreferrer" className={`flex h-12 flex-1 items-center justify-center rounded-lg font-bold ${primary.cls}`}>
              {primary.label}
            </a>
          </div>
        </div>
      )}
    </>
  );
}
