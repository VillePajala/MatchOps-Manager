import Link from "next/link";
import { CHANGE_FIELDS, formatValue, type Change } from "@/lib/changes";
import { daysUntil, formatDateRange } from "@/lib/dates";
import { SAVED_STATUSES, changesSince, type DeadlineEntry, type Team } from "@/lib/saved";
import { Tag } from "@/components/ui/Tag";
import { Paper } from "@/components/ui/Ticket";

type Props = { entry: DeadlineEntry; today: string; changes: Change[]; lastSeen: string | null; team: Team | undefined };

/** One saved tournament: dates, registration deadline (warned when near), status, note, recent changes. */
export function SavedItem({ entry: { item, row, deadline }, today, changes, lastSeen, team }: Props) {
  const days = daysUntil(today, deadline);
  const changed = changesSince(item, changes, lastSeen);
  return (
    <li>
      <Paper className="p-4">
        <div className="flex flex-wrap items-center gap-1.5">
          <Tag tone="saved">{SAVED_STATUSES[item.status]}</Tag>
          {team && <Tag>{team.name}</Tag>}
          {changed.length > 0 && <Tag tone="alert">Muuttunut</Tag>}
        </div>
        {row ? (
          <Link href={`/turnaus/${row.id}`} className="mt-2 block text-base font-bold leading-snug underline decoration-line underline-offset-2">{row.name}</Link>
        ) : (
          <p className="mt-2 text-base font-bold">{item.tournament_id}</p>
        )}
        <p className="mt-0.5 text-meta text-muted">
          {row ? [formatDateRange(row.edition.start_date, row.edition.end_date), row.city].filter(Boolean).join(" · ") : "Turnausta ei enää löydy kalenterista."}
        </p>
        {deadline && days !== null && (
          <p className={days <= 14 ? "mt-2 text-small font-bold text-flag" : "mt-2 text-small"}>
            Ilmoittautuminen päättyy {formatDateRange(deadline, null)}{days === 0 ? " (tänään)" : ` (${days} pv)`}
          </p>
        )}
        {item.note && <p className="mt-2 whitespace-pre-line text-small">{item.note}</p>}
        {changed.length > 0 && (
          <ul className="mt-2 border-t border-dashed border-line pt-2 text-small text-muted">
            {changed.flatMap((c) =>
              c.kind === "new_edition"
                ? [<li key={`${c.date}-ne`}>{formatDateRange(c.date, null)}: vuoden {c.year} turnaus julkaistu</li>]
                : c.fields.map((f) => (
                    <li key={`${c.date}-${f.field}`}>
                      {CHANGE_FIELDS[f.field]}: {formatValue(f.field, f.old)} → <span className="font-medium text-ink">{formatValue(f.field, f.new)}</span>
                    </li>
                  )),
            )}
          </ul>
        )}
      </Paper>
    </li>
  );
}
