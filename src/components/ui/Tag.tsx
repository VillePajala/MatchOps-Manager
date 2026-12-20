import { cx } from "./cx";

const TONE = {
  plain: "bg-tag text-ink", // age groups
  saved: "bg-stub text-stub-ink", // on the JoJo's list
  alert: "border border-flag text-flag", // something changed
};

/** A small label on a ticket, e.g. an age group "P2014–2019". */
export function Tag({ tone = "plain", children }: { tone?: keyof typeof TONE; children: React.ReactNode }) {
  return <span className={cx("rounded-full px-2 py-0.5 font-mono text-micro", TONE[tone])}>{children}</span>;
}
