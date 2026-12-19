import Link from "next/link";
import { summarize, type Change } from "@/lib/changes";
import { daysBetween, formatDateRange } from "@/lib/logic";

/** Front-page strip: what changed in the last 7 days; opens /muutokset. */
export function WeekSummary({ changes, today }: { changes: Change[]; today: string }) {
  if (!changes.length) return null;
  const week = changes.filter((c) => daysBetween(c.date, today) < 7);
  const parts = summarize(week);
  return (
    <Link href="/muutokset" className="mt-4 flex min-h-11 items-center justify-between gap-3 rounded-lg border border-dashed border-accent px-3 py-2.5 text-sm">
      <span className="min-w-0">
        <span className="block font-mono text-[11px] uppercase tracking-widest text-accent">
          {week.length ? "Tällä viikolla" : `Päivitetty ${formatDateRange(changes[0].date, null)}`}
        </span>
        <span className="block text-paper">{week.length ? parts.map((p) => p.label).join(" · ") : "Ei muutoksia viimeisen viikon aikana"}</span>
      </span>
      <span aria-hidden="true" className="shrink-0 text-accent">→</span>
    </Link>
  );
}
