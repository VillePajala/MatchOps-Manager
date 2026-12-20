import { daysBetween } from "@/lib/dates";
import { Eyebrow } from "@/components/ui/Text";

const short = (d: string) => `${Number(d.slice(8))}.${Number(d.slice(5, 7))}.`;

/** Today → registration deadline → tournament, with the deadline's place to scale. */
export function RegTimeline({ today, deadline, start }: { today: string; deadline: string; start: string }) {
  const left = daysBetween(today, deadline);
  const total = Math.max(daysBetween(today, start), 1);
  const pct = Math.min(Math.max((left / total) * 100, 4), 96);
  return (
    <div className="border-b border-dashed border-line pb-4 pt-3">
      <Eyebrow tone="muted" size="micro" spacing="caps-lg">Ilmoittautuminen</Eyebrow>
      <p className="mt-1 text-heading font-bold">{left === 0 ? "Viimeinen ilmoittautumispäivä tänään" : `${left} pv aikaa ilmoittautua`}</p>
      <div className="relative mx-1.5 mt-4 h-1.5 rounded-full bg-line/50" aria-hidden="true">
        <div className="grow-x absolute inset-y-0 left-0 rounded-full bg-accent" style={{ width: `${pct}%` }} />
        <span className="absolute -left-1.5 -top-1.25 size-4 rounded-full border-3 border-paper bg-ink" />
        <span className="absolute -top-1.25 size-4 -translate-x-1/2 rounded-full border-3 border-paper bg-flag" style={{ left: `${pct}%` }} />
        <span className="absolute -right-1.5 -top-1.25 size-4 rounded-full border-3 border-ink bg-paper" />
      </div>
      <div className="mt-2.5 grid grid-cols-3 font-mono text-caption leading-snug text-muted">
        <span>Tänään<br />{short(today)}</span>
        <span className="text-center text-flag">Ilmo päättyy<br />{short(deadline)}</span>
        <span className="text-right">Turnaus<br />{short(start)}</span>
      </div>
    </div>
  );
}
