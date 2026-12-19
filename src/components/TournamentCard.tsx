import Link from "next/link";
import type { ClientRow } from "@/lib/clientRow";
import { daysUntil, registrationState, shortRange } from "@/lib/logic";

const REG: Record<string, [string, string]> = {
  open: ["Ilmo auki", "bg-emerald-100 text-emerald-800"],
  closing_soon: ["Ilmo sulkeutuu", "bg-amber-100 text-amber-900"],
  closed: ["Ilmo suljettu", "bg-slate-200 text-slate-600"],
  not_open_yet: ["Ilmo ei vielä auki", "bg-sky-100 text-sky-800"],
  unknown: ["", ""],
};

export function TournamentCard({ row, today }: { row: ClientRow; today: string }) {
  const e = row.edition;
  const state = registrationState(row, today);
  const dl = daysUntil(today, e.registration_deadline);
  const [regText, regCls] = REG[state];

  return (
    <li className="rounded-xl border border-slate-200 bg-white shadow-sm">
      <div className="p-3">
        <Link href={`/turnaus/${row.id}`} className="block min-w-0 py-0.5">
          <p className="text-sm font-medium text-emerald-700">{shortRange(e.start_date, e.end_date, today)}</p>
          <h3 className="truncate text-base font-semibold leading-snug">{row.name}</h3>
          <p className="truncate text-sm text-slate-500">
            {[row.city, row.surface === "indoor" ? "Halli" : null, e.fee_min_eur ? `${e.fee_min_eur}${e.fee_max_eur && e.fee_max_eur !== e.fee_min_eur ? `–${e.fee_max_eur}` : ""} €` : null]
              .filter(Boolean)
              .join(" · ")}
          </p>
          <div className="mt-1.5 flex flex-wrap gap-1.5 text-xs font-medium">
            {regText && (
              <span className={`rounded-full px-2 py-0.5 ${regCls}`}>
                {regText}
                {state === "closing_soon" && dl !== null ? ` · ${dl} pv` : ""}
              </span>
            )}
          </div>
        </Link>
      </div>
    </li>
  );
}
