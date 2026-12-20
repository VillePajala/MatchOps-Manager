import { summarize, type Change } from "@/lib/changes";
import { daysBetween, formatDateRange } from "@/lib/dates";
import { Callout, Eyebrow } from "@/components/ui/Text";

/** Front-page strip: what changed in the last 7 days; opens /muutokset. */
export function WeekSummary({ changes, today }: { changes: Change[]; today: string }) {
  if (!changes.length) return null;
  const week = changes.filter((c) => daysBetween(c.date, today) < 7);
  const parts = summarize(week);
  return (
    <Callout href="/muutokset" className="mt-4">
      <span className="min-w-0">
        <Eyebrow as="span" size="micro" className="block">Päivitetty {formatDateRange(changes[0].date, null)}</Eyebrow>
        <span className="block text-paper">{week.length ? `Viikon aikana: ${parts.map((p) => p.label).join(" · ")}` : "Ei muutoksia viimeisen viikon aikana"}</span>
      </span>
    </Callout>
  );
}
