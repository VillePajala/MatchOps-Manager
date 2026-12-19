"use client";
import Link from "next/link";
import type { ClientRow } from "@/lib/clientRow";
import { daysUntil, registrationState, shortRange } from "@/lib/logic";
import { changedLabels } from "@/lib/snapshot";
import { useUserData } from "@/lib/store";
import { StarButton } from "./StarButton";

const REG: Record<string, [string, string]> = {
  open: ["Ilmo auki", "bg-emerald-100 text-emerald-800"],
  closing_soon: ["Ilmo sulkeutuu", "bg-amber-100 text-amber-900"],
  closed: ["Ilmo suljettu", "bg-slate-200 text-slate-600"],
  not_open_yet: ["Ilmo ei vielä auki", "bg-sky-100 text-sky-800"],
  unknown: ["", ""],
};

export function TournamentCard({ row, today, children }: { row: ClientRow; today: string; children?: React.ReactNode }) {
  const f = useUserData().follows[row.id];
  const e = row.edition;
  const state = registrationState(row, today);
  const dl = daysUntil(today, e.registration_deadline);
  const changes = f ? changedLabels(f.seen, { ...e, sources: [], notes: null }) : [];
  const [regText, regCls] = REG[state];

  return (
    <li className="rounded-xl border border-slate-200 bg-white shadow-sm">
      <div className="flex items-start gap-1 p-3 pr-1">
        <Link href={`/turnaus/${row.id}`} className="min-w-0 flex-1 py-0.5">
          <p className="text-sm font-medium text-emerald-700">{shortRange(e.start_date, e.end_date, today)}</p>
          <h3 className="truncate text-base font-semibold leading-snug">{row.name}</h3>
          <p className="truncate text-sm text-slate-500">
            {[row.city, row.surface === "indoor" ? "Halli" : null, e.fee_min_eur ? `${e.fee_min_eur}${e.fee_max_eur && e.fee_max_eur !== e.fee_min_eur ? `–${e.fee_max_eur}` : ""} €` : null]
              .filter(Boolean)
              .join(" · ")}
          </p>
          <div className="mt-1.5 flex flex-wrap gap-1.5 text-xs font-medium">
            {f?.status === "registered" && <span className="rounded-full bg-emerald-700 px-2 py-0.5 text-white">✓ Ilmoittauduttu</span>}
            {regText && f?.status !== "registered" && (
              <span className={`rounded-full px-2 py-0.5 ${regCls}`}>
                {regText}
                {state === "closing_soon" && dl !== null ? ` · ${dl} pv` : ""}
              </span>
            )}
            {changes.length > 0 && <span className="rounded-full bg-violet-100 px-2 py-0.5 text-violet-800">Muuttunut: {changes.join(", ")}</span>}
          </div>
        </Link>
        <StarButton id={row.id} edition={e} name={row.name} />
      </div>
      {children}
    </li>
  );
}
