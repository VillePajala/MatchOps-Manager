import Link from "next/link";
import { cx } from "./cx";

/** The date stub on the left of a ticket. `long` = a long date range, shown smaller. */
export function TicketStub({ day, month, weekday, long }: { day: string; month: string; weekday?: string | null; long?: boolean }) {
  return (
    <span className="flex w-23 shrink-0 flex-col items-center justify-center border-r-2 border-dashed border-stub-line bg-stub px-1 py-3 text-center">
      <span className={cx("whitespace-nowrap font-bold leading-tight", long ? "text-body" : "text-date")}>{day}</span>
      <span className="mt-0.5 text-meta text-stub-ink">{month}</span>
      {weekday && <span className="mt-1 font-mono text-micro uppercase tracking-caps-md text-stub-ink">{weekday}</span>}
    </span>
  );
}

/** A tappable ticket: paper card with a shadow that lifts on hover. Put a TicketStub and the details inside. */
export function TicketLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <Link
      href={href}
      className="flex overflow-hidden rounded-card bg-paper text-ink shadow-ticket transition duration-200 active:scale-99 md:hover:-translate-y-0.5 md:hover:shadow-ticket-hover"
    >
      {children}
    </Link>
  );
}

/** A paper panel on the ink page (tournament ticket on its own page, change-log groups). */
export function Paper({ className, children }: { className?: string; children: React.ReactNode }) {
  return <section className={cx("rounded-card bg-paper text-ink", className)}>{children}</section>;
}
