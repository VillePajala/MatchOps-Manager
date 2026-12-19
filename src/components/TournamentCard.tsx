import Link from "next/link";
import { ViewTransition } from "react";
import type { ClientRow } from "@/lib/clientRow";
import { daysUntil, registrationState, ticketStub } from "@/lib/logic";
import { RegStamp } from "./Stamp";

/** A tournament as a ticket: date stub on the left, perforation, details on the right. */
export function TournamentCard({ row, today, km, index = 0 }: { row: ClientRow; today: string; km?: number | null; index?: number }) {
  const e = row.edition;
  const stub = ticketStub(e.start_date, e.end_date);
  const fee = e.fee_min_eur ? `${e.fee_min_eur}${e.fee_max_eur && e.fee_max_eur !== e.fee_min_eur ? `–${e.fee_max_eur}` : ""} €` : null;

  return (
    <li className="rise" style={{ animationDelay: `${Math.min(index, 8) * 40}ms` }}>
      <ViewTransition name={`ticket-${row.id}`} share="ticket" default="none">
        <Link href={`/turnaus/${row.id}`} className="flex rounded-[10px] bg-paper text-ink transition-transform active:scale-[0.99]">
          <span className="flex w-[92px] shrink-0 flex-col items-center justify-center border-r-2 border-dashed border-line px-1 py-3">
            <span className={`whitespace-nowrap font-bold leading-tight ${stub.long ? "text-[15px]" : "text-[22px]"}`}>{stub.day}</span>
            <span className="mt-0.5 text-[13px] text-muted">{stub.month}</span>
          </span>
          <span className="min-w-0 flex-1 px-3 py-2.5">
            <span className="block truncate text-base font-bold leading-snug">{row.name}</span>
            <span className="mt-0.5 block truncate text-[13px] text-muted">
              {[row.city, km ? `${km} km` : null, row.surface === "indoor" ? "Halli" : null].filter(Boolean).join(" · ")}
            </span>
            <span className="mt-1.5 flex min-h-6 items-center justify-between gap-2">
              <span className="font-mono text-[13px]">{fee}</span>
              <RegStamp state={registrationState(row, today)} status={e.status} days={daysUntil(today, e.registration_deadline)} opens={e.registration_opens} />
            </span>
          </span>
        </Link>
      </ViewTransition>
    </li>
  );
}
