import Link from "next/link";
import { ViewTransition } from "react";
import type { ClientRow } from "@/lib/clientRow";
import { ageChips, registrationState } from "@/lib/logic";
import { daysUntil, ticketStub, weekdays } from "@/lib/dates";
import { RegStamp } from "./RegStamp";

/** A tournament as a ticket: date stub on the left, perforation, details on the right. */
export function TournamentCard({ row, today, km, index = 0 }: { row: ClientRow; today: string; km?: number | null; index?: number }) {
  const e = row.edition;
  const stub = ticketStub(e.start_date, e.end_date);
  const wd = weekdays(e.start_date, e.end_date);
  const ages = ageChips(e.categories);
  const fee = e.fee_min_eur ? `${e.fee_min_eur}${e.fee_max_eur && e.fee_max_eur !== e.fee_min_eur ? `–${e.fee_max_eur}` : ""} €` : null;

  return (
    <li className="rise" style={{ animationDelay: `${Math.min(index, 8) * 40}ms` }}>
      <ViewTransition name={`ticket-${row.id}`} share="ticket" default="none">
        <Link
          href={`/turnaus/${row.id}`}
          className="flex overflow-hidden rounded-[12px] bg-paper text-ink shadow-[0_10px_22px_-16px_rgba(0,0,0,0.7)] transition duration-200 active:scale-[0.99] md:hover:-translate-y-0.5 md:hover:shadow-[0_16px_28px_-16px_rgba(0,0,0,0.75)]"
        >
          <span className="flex w-[92px] shrink-0 flex-col items-center justify-center border-r-2 border-dashed border-stub-line bg-stub px-1 py-3">
            <span className={`whitespace-nowrap font-bold leading-tight ${stub.long ? "text-[15px]" : "text-[22px]"}`}>{stub.day}</span>
            <span className="mt-0.5 text-[13px] text-stub-ink">{stub.month}</span>
            {wd && <span className="mt-1 font-mono text-[11px] uppercase tracking-[0.12em] text-stub-ink">{wd}</span>}
          </span>
          <span className="min-w-0 flex-1 px-3.5 py-3">
            <span className="block truncate text-base font-bold leading-snug">{row.name}</span>
            <span className="mt-1 flex min-w-0 items-center gap-1 text-[13px] text-muted">
              <svg aria-hidden="true" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" className="shrink-0"><path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21Z" /><circle cx="12" cy="9.5" r="2.5" /></svg>
              <span className="truncate">{[row.city, km ? `${km} km` : null, row.surface === "indoor" ? "Halli" : null, fee].filter(Boolean).join(" · ")}</span>
            </span>
            <span className="mt-2 flex min-h-6 flex-wrap items-center justify-between gap-x-2 gap-y-1.5">
              <span className="flex min-w-0 flex-wrap gap-1">
                {ages.map((a) => <span key={a} className="rounded-full bg-ink/[0.07] px-2 py-0.5 font-mono text-[11px] text-ink">{a}</span>)}
              </span>
              <RegStamp state={registrationState(row, today)} status={e.status} days={daysUntil(today, e.registration_deadline)} opens={e.registration_opens} />
            </span>
          </span>
        </Link>
      </ViewTransition>
    </li>
  );
}
