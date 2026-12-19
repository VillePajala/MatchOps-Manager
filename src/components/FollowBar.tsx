"use client";
import type { ClientRow } from "@/lib/clientRow";
import { downloadIcs } from "@/lib/ics";
import { snapshotOf } from "@/lib/snapshot";
import { follow, patchFollow, unfollow, useUserData } from "@/lib/store";

/** Sticky bottom action bar on the tournament page (thumb-reachable on phones). */
export function FollowBar({ row }: { row: ClientRow }) {
  const f = useUserData().follows[row.id];
  const e = row.edition;
  return (
    <>
      <div className="flex flex-wrap gap-2">
        {f && (
          <div className="flex w-full gap-1 rounded-xl bg-slate-100 p-1">
            {(["interested", "registered"] as const).map((s) => (
              <button key={s} onClick={() => patchFollow(row.id, { status: s })} className={`h-9 flex-1 rounded-lg text-sm ${f.status === s ? "bg-white font-semibold shadow-sm" : "text-slate-600"}`}>
                {s === "interested" ? "Kiinnostaa" : "✓ Ilmoittauduttu"}
              </button>
            ))}
          </div>
        )}
        <button onClick={() => downloadIcs([row], `${row.id}.ics`)} className="h-10 rounded-xl border border-slate-300 bg-white px-3 text-sm">📅 Lisää kalenteriin</button>
      </div>
      <div className="fixed inset-x-0 bottom-14 z-30 border-t border-slate-200 bg-white/95 p-3 backdrop-blur md:static md:mt-4 md:border-0 md:bg-transparent md:p-0">
        <div className="mx-auto flex max-w-5xl gap-2">
          <button
            onClick={() => (f ? unfollow(row.id) : follow(row.id, snapshotOf({ ...e, sources: [], notes: null })))}
            className={`h-12 flex-1 rounded-xl border font-medium ${f ? "border-amber-400 bg-amber-50 text-amber-800" : "border-slate-300 bg-white"}`}
          >
            {f ? "★ Seurataan" : "☆ Seuraa"}
          </button>
          {e.registration_url ? (
            <a href={e.registration_url} target="_blank" rel="noopener noreferrer" className="flex h-12 flex-[1.4] items-center justify-center rounded-xl bg-emerald-700 font-medium text-white">
              Ilmoittaudu →
            </a>
          ) : e.official_url ? (
            <a href={e.official_url} target="_blank" rel="noopener noreferrer" className="flex h-12 flex-[1.4] items-center justify-center rounded-xl bg-slate-800 font-medium text-white">
              Turnauksen sivut →
            </a>
          ) : null}
        </div>
      </div>
    </>
  );
}
