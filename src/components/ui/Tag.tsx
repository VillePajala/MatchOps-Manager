/** A small label on a ticket, e.g. an age group "P2014–2019". */
export function Tag({ children }: { children: React.ReactNode }) {
  return <span className="rounded-full bg-tag px-2 py-0.5 font-mono text-micro text-ink">{children}</span>;
}
