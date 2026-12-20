import { SectionTitle } from "./Text";

/** A label/value row; renders nothing without a value. Two columns from sm up. */
export function DetailRow({ label, value }: { label: string; value: React.ReactNode }) {
  return value ? (
    <div className="grid gap-1 border-b border-dashed border-line py-3 last:border-0 sm:grid-cols-3 sm:gap-3">
      <dt className="text-caption font-semibold uppercase tracking-caps-sm text-muted">{label}</dt>
      <dd className="text-body leading-relaxed sm:col-span-2">{value}</dd>
    </div>
  ) : null;
}

/** DetailRows under a SectionTitle; hidden when `show` is falsy (none of its rows has a value). */
export function DetailGroup({ title, children, show }: { title: string; children: React.ReactNode; show: unknown }) {
  if (!show) return null;
  return (
    <section className="pt-5">
      <SectionTitle>{title}</SectionTitle>
      <dl className="mt-1">{children}</dl>
    </section>
  );
}

/** A white tile with a small label and a bold value; renders nothing without a value. */
export function FactTile({ label, value }: { label: string; value: string | null }) {
  return value ? (
    <div className="rounded-control bg-surface px-3 py-2.5">
      <p className="text-micro font-semibold uppercase tracking-caps-sm text-muted">{label}</p>
      <p className="mt-0.5 text-body font-bold leading-snug">{value}</p>
    </div>
  ) : null;
}
