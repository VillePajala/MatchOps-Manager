/** Line icons (decorative: always aria-hidden; the control around them carries the label). */
const svg = (size: number, strokeWidth: number) => ({
  "aria-hidden": true, width: size, height: size, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth,
});

export const CloseIcon = () => <svg {...svg(18, 2.5)}><path d="M6 6l12 12M18 6 6 18" /></svg>;
export const PinIcon = () => (
  <svg {...svg(13, 2.2)} className="shrink-0"><path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21Z" /><circle cx="12" cy="9.5" r="2.5" /></svg>
);
export const MailIcon = () => <svg {...svg(16, 2)}><rect x="3" y="5" width="18" height="14" rx="2" /><path d="m3 7 9 6 9-6" /></svg>;
export const PhoneIcon = () => (
  <svg {...svg(16, 2)}><path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2" /></svg>
);
