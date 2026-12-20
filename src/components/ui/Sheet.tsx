/** A bottom sheet on phones, a centred dialog from md up. Tapping the scrim closes it. */
export function Sheet({ label, title, onClose, children }: { label: string; title: string; onClose: () => void; children: React.ReactNode }) {
  return (
    <div className="fixed inset-0 z-40 flex items-end justify-center bg-scrim md:items-center" onClick={onClose}>
      <SheetPanel label={label} title={title}>{children}</SheetPanel>
    </div>
  );
}

/** The sheet's panel alone (used by Sheet, and shown statically on /tyyli). */
export function SheetPanel({ label, title, children }: { label: string; title: string; children: React.ReactNode }) {
  return (
    <div
      role="dialog"
      aria-label={label}
      onClick={(e) => e.stopPropagation()}
      className="max-h-[85vh] w-full space-y-4 overflow-y-auto rounded-t-sheet bg-paper p-4 pb-safe-4 text-ink md:max-w-md md:rounded-sheet"
    >
      <div className="mx-auto h-1 w-10 rounded-full bg-line md:hidden" />
      <h2 className="text-subtitle font-bold">{title}</h2>
      {children}
    </div>
  );
}
