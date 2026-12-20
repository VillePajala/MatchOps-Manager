"use client";
import type { ClientRow } from "@/lib/clientRow";
import { downloadIcs } from "@/lib/ics";
import { Button } from "@/components/ui/Button";

/**
 * Tournament page actions. Secondary row: calendar + tournament site. Primary (sticky on phones,
 * thumb-reachable): registration form → tournament site → first source, so every tournament has one.
 */
export function ActionBar({ row, sourceUrl }: { row: ClientRow; sourceUrl?: string }) {
  const e = row.edition;
  const primary = e.registration_url
    ? { href: e.registration_url, label: "Ilmoittaudu →", variant: "accent" as const }
    : e.official_url
      ? { href: e.official_url, label: "Turnauksen sivut →", variant: "accent" as const }
      : sourceUrl
        ? { href: sourceUrl, label: "Lähde →", variant: "dark-2" as const }
        : null;
  const siteButton = e.registration_url && e.official_url && e.official_url !== e.registration_url;
  return (
    <>
      <div className="flex gap-2">
        <Button className="flex-1" onClick={() => downloadIcs([row], `${row.id}.ics`)}>Lisää kalenteriin</Button>
        {siteButton && <Button className="flex-1" href={e.official_url!} external>Turnauksen sivut ↗</Button>}
      </div>
      {primary && (
        <div className="fixed inset-x-0 bottom-0 z-30 border-t border-ink-2 bg-ink/95 p-3 pb-safe-3 backdrop-blur md:static md:mt-4 md:border-0 md:bg-transparent md:p-0">
          <div className="mx-auto flex max-w-5xl">
            <Button size="lg" variant={primary.variant} className="flex-1" href={primary.href} external>{primary.label}</Button>
          </div>
        </div>
      )}
    </>
  );
}
