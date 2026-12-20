import { cx } from "./cx";

/**
 * A toggle chip. `tone="dark"` sits on the ink page (quick filters); `tone="light"` sits on paper (options in a
 * sheet). Note: dark chips are 36px and light ones 40px high, under the 44px tap-target rule (consolidate?).
 */
export function Chip({
  active, tone = "light", onClick, children,
}: { active: boolean; tone?: "dark" | "light"; onClick: () => void; children: React.ReactNode }) {
  const cls =
    tone === "dark"
      ? cx("h-9 shrink-0 rounded-control px-3 text-small", active ? "bg-accent font-bold text-ink" : "bg-ink-2 text-paper")
      : cx("h-10 shrink-0 rounded-control border px-3 text-small", active ? "border-ink bg-ink font-bold text-paper" : "border-line bg-surface text-ink");
  return <button type="button" aria-pressed={active} className={cls} onClick={onClick}>{children}</button>;
}

/** A horizontally scrolling row of chips that runs to the screen edges. */
export function ChipRow({ children }: { children: React.ReactNode }) {
  return <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 scrollbar-none">{children}</div>;
}
