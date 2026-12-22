/**
 * Staff dashboard styles, shared so every screen uses one button hierarchy,
 * one card shape and one type scale (matching the customer app's radii).
 *
 * Buttons
 * - primary: solid green, the main action of a card (Claim, Accept, Assign).
 * - secondary: solid sand, the supporting action.
 * - outline: strong outline, for a second option that still matters.
 * - danger: red outline; always pair with a confirmation (ConfirmDialog).
 * All are at least 48px tall, show a pressed scale and a clear disabled state.
 */
const btnBase =
  "inline-flex min-h-12 items-center justify-center gap-2 rounded-xl px-5 text-[15px] font-bold no-underline transition-[transform,background-color,border-color] active:scale-[0.97] disabled:cursor-not-allowed disabled:opacity-50 disabled:active:scale-100";

export const staffBtn = {
  primary: `${btnBase} bg-ago-green text-white hover:bg-ago-green-deep hover:text-white`,
  secondary: `${btnBase} bg-ago-sand text-ago-ink hover:bg-ago-green-tint hover:text-ago-ink`,
  outline: `${btnBase} border-2 border-ago-ink bg-white text-ago-ink hover:bg-ago-sand hover:text-ago-ink`,
  danger: `${btnBase} border-2 border-ago-red bg-white text-ago-red-deep hover:bg-ago-red-tint`,
  /** The confirm step of a destructive action. */
  dangerSolid: `${btnBase} bg-ago-red text-white hover:bg-ago-red-deep`,
  /** Compact variant for dense desktop tables; still 44px tall. */
  compact:
    "inline-flex min-h-11 items-center justify-center gap-1.5 rounded-xl px-4 text-sm font-bold transition-[transform,background-color] active:scale-[0.97] disabled:cursor-not-allowed disabled:opacity-50",
} as const;

export const staffCard = "rounded-[20px] border border-ago-line bg-white p-4 sm:p-5";

/** Section kicker / micro-label: 12px, readable spacing, solid colour. */
export const staffLabel = "text-xs font-bold uppercase tracking-[0.06em] text-ago-muted";

export const staffHeading = "font-display text-xl font-extrabold tracking-[-0.02em] text-ago-ink";

/** Visible label wrapping an input. */
export const staffField = "flex flex-col gap-1.5 text-sm font-bold text-ago-ink";

/** Inputs are 16px so iOS doesn't zoom on focus. */
export const staffInput =
  "h-12 w-full rounded-xl border border-ago-line bg-white px-3.5 text-base font-normal text-ago-ink outline-none placeholder:text-ago-muted focus:border-ago-green focus:ring-4 focus:ring-ago-green-tint disabled:bg-ago-sand";

/** Bottom padding for pages that show StaffBottomNav on mobile. */
export const STAFF_NAV_PAD = "pb-[calc(5.5rem+env(safe-area-inset-bottom))] lg:pb-10";
