import { useState, type ReactNode } from "react";
import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";
import { staffBtn } from "./staffStyles";

/** Status, not an action: a dot and a word. */
export const StatusBadge = ({
  tone = "neutral",
  children,
  onDark = false,
  className,
}: {
  tone?: "on" | "off" | "warn" | "neutral";
  children: ReactNode;
  onDark?: boolean;
  className?: string;
}) => (
  <span
    className={cn(
      "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[13px] font-bold",
      onDark
        ? {
            on: "bg-ago-green-light/15 text-ago-green-light",
            off: "bg-white/10 text-ago-line",
            warn: "bg-ago-sun/15 text-ago-sun",
            neutral: "bg-white/10 text-ago-line",
          }[tone]
        : {
            on: "bg-ago-green-tint text-ago-green-deep",
            off: "bg-ago-sand text-ago-ink",
            warn: "bg-ago-sun-tint text-ago-sun-deep",
            neutral: "bg-ago-sand text-ago-ink",
          }[tone],
      className
    )}
  >
    <span
      aria-hidden
      className={cn(
        "size-2 rounded-full",
        {
          on: onDark ? "bg-ago-green-light" : "bg-ago-green",
          off: onDark ? "bg-ago-line" : "bg-ago-muted",
          warn: "bg-ago-sun",
          neutral: onDark ? "bg-ago-line" : "bg-ago-muted",
        }[tone]
      )}
    />
    {children}
  </span>
);

/**
 * A real switch: the state is written next to it and the track changes colour.
 * The whole row is the tap target (at least 48px).
 */
export const StaffSwitch = ({
  checked,
  onChange,
  label,
  onText = "On",
  offText = "Off",
  disabled,
  busy,
  onDark = false,
  size = "md",
  className,
}: {
  checked: boolean;
  onChange: (next: boolean) => void;
  label: string;
  onText?: string;
  offText?: string;
  disabled?: boolean;
  busy?: boolean;
  onDark?: boolean;
  size?: "md" | "lg";
  className?: string;
}) => (
  <button
    type="button"
    role="switch"
    aria-checked={checked}
    aria-label={label}
    disabled={disabled || busy}
    onClick={() => onChange(!checked)}
    className={cn(
      "inline-flex min-h-12 items-center gap-3 rounded-full text-left transition-opacity disabled:cursor-not-allowed disabled:opacity-60",
      className
    )}
  >
    <span
      aria-hidden
      className={cn(
        "relative shrink-0 rounded-full transition-colors",
        size === "lg" ? "h-9 w-16" : "h-7 w-12",
        checked ? "bg-ago-green" : onDark ? "bg-white/25" : "bg-ago-muted/40"
      )}
    >
      <span
        className={cn(
          "absolute top-1 rounded-full bg-white shadow transition-transform",
          size === "lg" ? "size-7" : "size-5",
          checked ? (size === "lg" ? "translate-x-8" : "translate-x-6") : "translate-x-1"
        )}
      />
    </span>
    <span
      className={cn(
        "font-bold",
        size === "lg" ? "text-lg" : "text-[15px]",
        onDark ? (checked ? "text-ago-green-light" : "text-white") : checked ? "text-ago-green-deep" : "text-ago-ink"
      )}
    >
      {busy ? "Saving…" : checked ? onText : offText}
    </span>
  </button>
);

/** Reference stat style (Handler): dark tile, readable label, big yellow number. */
export const StatTile = ({ label, value, hint }: { label: string; value: ReactNode; hint?: string }) => (
  <div className="min-w-0 rounded-2xl bg-white/10 px-3 py-2.5">
    <p className="line-clamp-2 text-xs font-bold uppercase leading-tight tracking-[0.06em] text-ago-line">{label}</p>
    <p className="mt-0.5 truncate font-display text-2xl font-extrabold tabular-nums text-ago-sun sm:text-[28px]">
      {value}
    </p>
    {hint ? <p className="truncate text-[13px] text-ago-line">{hint}</p> : null}
  </div>
);

/**
 * Stats for a dark header. Phones show the first `lead` tiles in a grid and the
 * rest behind "More stats"; wider screens show them all in one row.
 */
export const StatStrip = ({
  stats,
  lead = 3,
}: {
  stats: { label: string; value: ReactNode; hint?: string }[];
  lead?: number;
}) => {
  const [open, setOpen] = useState(false);
  const extra = stats.length - lead;
  return (
    <div className="mt-4">
      <div
        className={cn(
          "grid gap-2",
          stats.length <= 2 ? "grid-cols-2" : "grid-cols-3",
          stats.length > 3 && "sm:grid-cols-3 lg:grid-cols-6"
        )}
      >
        {stats.map((s, i) => (
          <div key={s.label} className={cn(i >= lead && !open && "hidden sm:block")}>
            <StatTile {...s} />
          </div>
        ))}
      </div>
      {extra > 0 && (
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          className="mt-2 inline-flex min-h-11 items-center gap-1.5 rounded-full px-1 text-sm font-bold text-ago-sun sm:hidden"
        >
          {open ? "Fewer stats" : `More stats (${extra})`}
          <ChevronDown className={cn("size-4 transition-transform", open && "rotate-180")} aria-hidden />
        </button>
      )}
    </div>
  );
};

/** Accordion for detail that doesn't need to be on screen by default. */
export const Disclosure = ({
  summary,
  children,
  defaultOpen = false,
  className,
}: {
  summary: ReactNode;
  children: ReactNode;
  defaultOpen?: boolean;
  className?: string;
}) => (
  <details open={defaultOpen} className={cn("group rounded-[20px] border border-ago-line bg-white", className)}>
    <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between gap-3 px-4 py-3 text-[15px] font-bold text-ago-ink [&::-webkit-details-marker]:hidden">
      <span className="min-w-0">{summary}</span>
      <ChevronDown className="size-5 shrink-0 text-ago-muted transition-transform group-open:rotate-180" aria-hidden />
    </summary>
    <div className="border-t border-ago-line px-4 pb-4 pt-3">{children}</div>
  </details>
);

/** First `step` items, then a "Show more" button. */
export function useShowMore<T>(items: T[], step = 10) {
  const [count, setCount] = useState(step);
  const visible = items.slice(0, count);
  const remaining = items.length - visible.length;
  const button =
    remaining > 0 ? (
      <button type="button" onClick={() => setCount((c) => c + step)} className={cn(staffBtn.secondary, "mt-3 w-full")}>
        Show {Math.min(step, remaining)} more · {remaining} left
      </button>
    ) : null;
  return { visible, button, remaining };
}

/** Placeholder blocks shaped like a list of cards. */
export const StaffSkeleton = ({ rows = 3, className }: { rows?: number; className?: string }) => (
  <div className={cn("space-y-3 motion-safe:animate-pulse", className)} aria-busy="true">
    <p className="sr-only">Loading…</p>
    {Array.from({ length: rows }, (_, i) => (
      <div key={i} className="rounded-[20px] border border-ago-line p-4" aria-hidden>
        <div className="h-4 w-2/5 rounded-full bg-ago-sand" />
        <div className="mt-3 h-3 w-4/5 rounded-full bg-ago-sand" />
        <div className="mt-2 h-3 w-3/5 rounded-full bg-ago-sand" />
      </div>
    ))}
  </div>
);

/** One sentence and, optionally, the next action. */
export const EmptyState = ({ children, action }: { children: ReactNode; action?: ReactNode }) => (
  <div className="rounded-[20px] bg-ago-sand px-4 py-6 text-center">
    <p className="text-[15px] text-ago-ink">{children}</p>
    {action ? <div className="mt-3 flex justify-center">{action}</div> : null}
  </div>
);
