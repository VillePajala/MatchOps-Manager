import Link from "next/link";
import type { ClientRow } from "@/lib/clientRow";
import { daysUntil, registrationState, ticketStub } from "@/lib/logic";

/** A tournament as a ticket: date stub on the left, perforation, details on the right. */
export function TournamentCard({ row, today, km }: { row: ClientRow; today: string; km?: number | null }) {
  const e = row.edition;
  const state = registrationState(row, today);
  const dl = daysUntil(today, e.registration_deadline);
  const stub = ticketStub(e.start_date, e.end_date, today);
  const fee = e.fee_min_eur ? `${e.fee_min_eur}${e.fee_max_eur && e.fee_max_eur !== e.fee_min_eur ? `–${e.fee_max_eur}` : ""} €` : null;

  return (
    <li>
      <Link href={`/turnaus/${row.id}`} className="flex rounded-[10px] bg-paper text-ink transition-transform active:scale-[0.99]">
        <span className="flex w-[74px] shrink-0 flex-col items-center justify-center border-r-2 border-dashed border-line py-3">
          <span className="font-mono text-[11px] text-muted">{stub.mon}</span>
          <span className="text-[28px] font-bold leading-none">{stub.day}</span>
          <span className="font-mono text-[11px] text-muted">{stub.len}</span>
        </span>
        <span className="min-w-0 flex-1 px-3 py-2.5">
          <span className="block truncate text-base font-bold leading-snug">{row.name}</span>
          <span className="mt-0.5 block truncate text-[13px] text-muted">
            {[row.city, km ? `${km} km` : null, row.surface === "indoor" ? "Halli" : null].filter(Boolean).join(" · ")}
          </span>
          <span className="mt-1.5 flex min-h-5 items-center justify-between gap-2">
            <span className="font-mono text-[13px]">{fee}</span>
            <RegTag state={state} days={dl} />
          </span>
        </span>
      </Link>
    </li>
  );
}

function RegTag({ state, days }: { state: ReturnType<typeof registrationState>; days: number | null }) {
  if (state === "open") return <span className="rounded bg-flag px-2 py-0.5 text-xs font-bold text-white">Ilmo auki</span>;
  if (state === "closing_soon")
    return <span className="rounded bg-accent px-2 py-0.5 text-xs font-bold text-ink">Sulkeutuu{days !== null ? ` ${days} pv` : ""}</span>;
  if (state === "not_open_yet") return <span className="rounded border border-line px-2 py-0.5 text-xs font-medium text-muted">Ilmo ei vielä auki</span>;
  if (state === "closed") return <span className="text-xs font-medium text-muted">Ilmo suljettu</span>;
  return null;
}
