/** Layout blocks of the tournament page: label/value rows, titled groups, fact tiles. */
export function Field({ label, value }: { label: string; value: React.ReactNode }) {
  return value ? (
    <div className="grid gap-1 border-b border-dashed border-line py-3 last:border-0 sm:grid-cols-3 sm:gap-3">
      <dt className="text-xs font-semibold uppercase tracking-[0.08em] text-muted">{label}</dt>
      <dd className="text-[15px] leading-relaxed sm:col-span-2">{value}</dd>
    </div>
  ) : null;
}

/** A group of fields under a heading; hidden when none of its fields has a value. */
export function Group({ title, children, show }: { title: string; children: React.ReactNode; show: unknown }) {
  if (!show) return null;
  return (
    <section className="pt-5">
      <h3 className="flex items-center gap-2 text-[17px] font-bold">
        <span aria-hidden="true" className="h-4 w-1 rounded-full bg-accent" />
        {title}
      </h3>
      <dl className="mt-1">{children}</dl>
    </section>
  );
}

export function Fact({ label, value }: { label: string; value: string | null }) {
  return value ? (
    <div className="rounded-lg bg-white px-3 py-2.5">
      <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-muted">{label}</p>
      <p className="mt-0.5 text-[15px] font-bold leading-snug">{value}</p>
    </div>
  ) : null;
}

/** "example.fi › page" for a source link. */
export const host = (url: string) => {
  try {
    const u = new URL(url);
    const path = u.pathname.replace(/\/$/, "");
    return u.hostname.replace(/^www\./, "") + (path && path !== "/" ? ` › ${decodeURIComponent(path.split("/").filter(Boolean).at(-1) ?? "")}` : "");
  } catch {
    return url;
  }
};
