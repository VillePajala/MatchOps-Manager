import type { ClientRow } from "@/lib/clientRow";
import { groupByMonth } from "@/lib/dates";
import { Eyebrow } from "@/components/ui/Text";
import { TournamentCard, type CardMark } from "./TournamentCard";

type Props = {
  rows: ClientRow[];
  today: string;
  kmOf?: (r: ClientRow) => number | null;
  /** Beta: marks for tournaments on the JoJo's list. */
  markOf?: (r: ClientRow) => CardMark | null;
  stickyTop?: number;
};

/** Cards grouped under month headers that stay at the top while scrolling (below `stickyTop`). */
export function TournamentList({ rows, today, kmOf, markOf, stickyTop = 0 }: Props) {
  let i = 0;
  return (
    <div className="space-y-4">
      {groupByMonth(rows).map((g) => (
        <section key={g.key} aria-label={g.label}>
          <h2 style={{ top: stickyTop }} className="sticky z-10 -mx-4 flex items-baseline justify-between border-b border-dashed border-ink-2 bg-ink px-4 py-2">
            <Eyebrow as="span" size="meta" spacing="caps-xl" upper={false}>{g.label}</Eyebrow>
            <span className="font-mono text-caption text-line">{g.rows.length} {g.rows.length === 1 ? "turnaus" : "turnausta"}</span>
          </h2>
          <ul className="mt-3 space-y-2.5">
            {g.rows.map((r) => <TournamentCard key={r.id} row={r} today={today} km={kmOf?.(r)} mark={markOf?.(r)} index={i++} />)}
          </ul>
        </section>
      ))}
    </div>
  );
}
