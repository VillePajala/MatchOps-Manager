import { useId } from "react";
import { cx } from "./cx";
import { CloseIcon } from "./icons";

/**
 * A labelled group in a form or sheet: small mono caps label above the control(s). The label names the group
 * for screen readers; a single input or select inside still needs its own `aria-label`.
 */
export function FormField({ label, children }: { label: string; children: React.ReactNode }) {
  const id = useId();
  return (
    <div role="group" aria-labelledby={id}>
      <p id={id} className="mb-1.5 font-mono text-caption uppercase tracking-caps-xs text-muted">{label}</p>
      {children}
    </div>
  );
}

const FIELD = "h-11 w-full rounded-control border border-line bg-surface px-3 text-base text-ink";

/** A text input on paper. `aria-label` is required: placeholders aren't names. */
export function TextInput(props: React.InputHTMLAttributes<HTMLInputElement> & { "aria-label": string }) {
  return <input {...props} className={FIELD} />;
}

/** A select on paper. `aria-label` is required. */
export function Select(props: React.SelectHTMLAttributes<HTMLSelectElement> & { "aria-label": string }) {
  return <select {...props} className={FIELD} />;
}

/** A multi-line text field on paper (notes). `aria-label` is required. */
export function TextArea(props: React.TextareaHTMLAttributes<HTMLTextAreaElement> & { "aria-label": string }) {
  return <textarea rows={3} {...props} className="w-full rounded-control border border-line bg-surface px-3 py-2 text-base text-ink" />;
}

/** The search field on the ink page, with a clear button while it has text. */
export function SearchInput({
  value, onChange, onClear, label, placeholder,
}: { value: string; onChange: (v: string) => void; onClear: () => void; label: string; placeholder: string }) {
  return (
    <div className="relative min-w-0 flex-1">
      <input
        type="search"
        aria-label={label}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        enterKeyHint="search"
        className={cx(
          "h-11 w-full rounded-control bg-ink-2 pl-3 pr-11 text-base text-paper placeholder:text-line focus:outline-2 focus:outline-accent [&::-webkit-search-cancel-button]:hidden",
          value && "outline-2 outline-accent",
        )}
      />
      {value && (
        <button type="button" onClick={onClear} aria-label="Tyhjennä haku" className="absolute inset-y-0 right-0 flex w-11 items-center justify-center text-accent">
          <CloseIcon />
        </button>
      )}
    </div>
  );
}
