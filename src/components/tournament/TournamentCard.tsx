import { ViewTransition } from "react";
import type { ClientRow } from "@/lib/clientRow";
import { ticketStub, weekdays, daysUntil } from "@/lib/dates";
import { ageChips, registrationState } from "@/lib/logic";
import { PinIcon } from "@/components/ui/icons";
import { Tag } from "@/components/ui/Tag";
import { TicketLink, TicketStub } from "@/components/ui/Ticket";
import { RegStamp } from "./RegStamp";

/** On the JoJo's list (beta): its status label, and whether it changed since the last look. */
export type CardMark = { status: string; changed: boolean };

/** A tournament as a ticket: date stub on the left, perforation, details on the right. */
export function TournamentCard({ row, today, km, mark, index = 0 }: { row: ClientRow; today: string; km?: number | null; mark?: CardMark | null; index?: number }) {
  const e = row.edition;
  const stub = ticketStub(e.start_date, e.end_date);
  const ages = ageChips(e.categories);
  const fee = e.fee_min_eur ? `${e.fee_min_eur}${e.fee_max_eur && e.fee_max_eur !== e.fee_min_eur ? `–${e.fee_max_eur}` : ""} €` : null;

  return (
    <li className="rise" style={{ animationDelay: `${Math.min(index, 8) * 40}ms` }}>
      <ViewTransition name={`ticket-${row.id}`} share="ticket" default="none">
        <TicketLink href={`/turnaus/${row.id}`}>
          <TicketStub day={stub.day} month={stub.month} weekday={weekdays(e.start_date, e.end_date)} long={stub.long} />
          <span className="min-w-0 flex-1 px-3.5 py-3">
            <span className="block truncate text-base font-bold leading-snug">{row.name}</span>
            <span className="mt-1 flex min-w-0 items-center gap-1 text-meta text-muted">
              <PinIcon />
              <span className="truncate">{[row.city, km ? `${km} km` : null, row.surface === "indoor" ? "Halli" : null, fee].filter(Boolean).join(" · ")}</span>
            </span>
            <span className="mt-2 flex min-h-6 flex-wrap items-center justify-between gap-x-2 gap-y-1.5">
              <span className="flex min-w-0 flex-wrap gap-1">
                {mark && <Tag tone="saved">★ {mark.status}</Tag>}
                {mark?.changed && <Tag tone="alert">Muuttunut</Tag>}
                {ages.map((a) => <Tag key={a}>{a}</Tag>)}
              </span>
              <RegStamp state={registrationState(row, today)} status={e.status} days={daysUntil(today, e.registration_deadline)} opens={e.registration_opens} />
            </span>
          </span>
        </TicketLink>
      </ViewTransition>
    </li>
  );
}
