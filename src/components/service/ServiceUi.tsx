import type { ReactNode, Ref } from "react";
import { Bike, Check, MessageCircle, Phone, type LucideIcon } from "lucide-react";
import FallbackImage from "@/components/FallbackImage";
import { cn } from "@/lib/utils";
import { CONTENT_GRID, PAGE_FRAME, STICKY_ASIDE } from "@/components/layout/PageContainer";

/** Building blocks for the service request pages (gas, MoMo, wellness, bins…). */

type ShellProps = {
  kicker: string;
  title: string;
  /** Second part of the heading, shown in yellow. */
  highlight?: string;
  intro?: ReactNode;
  image?: string;
  icon: LucideIcon;
  /** Sticky side column on lg+ (e.g. the live cost summary). Defaults to the help card. */
  aside?: ReactNode;
  children: ReactNode;
};

const HELP_POINTS = [
  { icon: Bike, label: "We bring am to your gate" },
  { icon: MessageCircle, label: "Every update on WhatsApp" },
  { icon: Phone, label: "A real person on the line" },
];

/** Default side card for service pages: what to expect and how to reach us. */
export const ServiceHelpCard = () => (
  <section className="rounded-[22px] bg-ago-sand p-5 lg:p-6">
    <h2 className="font-display text-xl font-extrabold tracking-[-0.02em]">Need a hand?</h2>
    <ul className="mt-3 space-y-2.5 text-[15px]">
      {HELP_POINTS.map(({ icon: Icon, label }) => (
        <li key={label} className="flex items-center gap-2.5">
          <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-ago-green-tint text-ago-green-deep">
            <Icon className="size-4" aria-hidden />
          </span>
          {label}
        </li>
      ))}
    </ul>
    <a
      href="https://wa.me/233543737012"
      target="_blank"
      rel="noreferrer"
      className="mt-4 inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-ago-green text-[15px] font-bold text-white no-underline transition-transform hover:bg-ago-green-deep hover:text-white active:scale-[0.97]"
    >
      <MessageCircle className="size-4" aria-hidden />
      Chat with us
    </a>
  </section>
);

/** Page wrapper with the green hero used by every service page. */
export const ServiceShell = ({
  kicker,
  title,
  highlight,
  intro,
  image,
  icon: Icon,
  aside,
  children,
}: ShellProps) => (
  <div className="w-full flex-1 bg-white font-friendly text-ago-ink">
    <div className={cn(PAGE_FRAME, "pb-12 pt-3")}>
      <section className="grid items-center gap-5 rounded-[28px] bg-ago-green p-5 text-white sm:grid-cols-[1fr_auto] sm:p-8 lg:rounded-[32px] lg:p-10">
        <div>
          <span className="inline-block rounded-full bg-ago-sun px-3 py-1 text-xs font-bold text-ago-ink sm:text-sm">
            {kicker}
          </span>
          <h1 className="mt-3 text-balance font-display text-[38px] font-extrabold leading-[0.98] tracking-[-0.03em] sm:text-5xl lg:text-6xl">
            {title}
            {highlight && (
              <>
                {" "}
                <span className="text-ago-sun">{highlight}</span>
              </>
            )}
          </h1>
          {intro && (
            <p className="mt-3 max-w-xl text-pretty text-[15px] leading-relaxed sm:text-base lg:text-lg">{intro}</p>
          )}
        </div>
        <div className="hidden h-44 w-40 overflow-hidden rounded-3xl sm:block lg:h-52 lg:w-48">
          <FallbackImage
            srcs={[image]}
            className="size-full object-cover"
            fallback={
              <div className="flex size-full items-center justify-center bg-ago-green-soft">
                <Icon className="size-12" strokeWidth={1.5} aria-hidden />
              </div>
            }
          />
        </div>
      </section>
      <div className={cn(CONTENT_GRID, "lg:mt-2")}>
        <div className="min-w-0">{children}</div>
        <aside className={cn("hidden lg:mt-5 lg:block", STICKY_ASIDE)}>{aside ?? <ServiceHelpCard />}</aside>
      </div>
    </div>
  </div>
);

/** Numbered form section. */
export const Step = ({
  n,
  title,
  hint,
  children,
  className,
}: {
  n: number;
  title: string;
  hint?: ReactNode;
  children: ReactNode;
  className?: string;
}) => (
  <section className={cn("rounded-[22px] border border-ago-line bg-white p-5 lg:p-6", className)}>
    <h2 className="flex items-center gap-2.5 font-display text-xl font-extrabold tracking-[-0.02em]">
      <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-ago-ink font-friendly text-sm font-bold text-ago-sun">
        {n}
      </span>
      {title}
    </h2>
    {hint && <p className="mt-1.5 text-sm text-ago-muted">{hint}</p>}
    <div className="mt-4">{children}</div>
  </section>
);

/** Round toggle chip: green when selected. */
export const Chip = ({
  selected,
  onClick,
  children,
  className,
}: {
  selected: boolean;
  onClick: () => void;
  children: ReactNode;
  className?: string;
}) => (
  <button
    type="button"
    aria-pressed={selected}
    onClick={onClick}
    className={cn(
      "h-11 rounded-full px-4 text-[15px] tabular-nums transition-colors",
      selected
        ? "bg-ago-green font-bold text-white"
        : "bg-ago-sand font-medium text-ago-ink hover:bg-ago-green-tint",
      className
    )}
  >
    {children}
  </button>
);

/** Bigger selectable card for options that need a second line. */
export const OptionCard = ({
  selected,
  onClick,
  title,
  sub,
}: {
  selected: boolean;
  onClick: () => void;
  title: ReactNode;
  sub?: ReactNode;
}) => (
  <button
    type="button"
    aria-pressed={selected}
    onClick={onClick}
    className={cn(
      "relative rounded-2xl border-2 p-3.5 text-left transition-colors active:scale-[0.98]",
      selected ? "border-ago-green bg-ago-green-tint" : "border-ago-line bg-white hover:border-ago-green"
    )}
  >
    <span className="block font-display text-xl font-extrabold tracking-[-0.02em]">{title}</span>
    {sub && <span className="mt-0.5 block text-[13px] text-ago-muted">{sub}</span>}
    {selected && (
      <span className="absolute right-2.5 top-2.5 flex size-6 items-center justify-center rounded-full bg-ago-green text-white">
        <Check className="size-3.5" strokeWidth={3} aria-hidden />
      </span>
    )}
  </button>
);

/** Yellow cost breakdown with a big total. */
export const CostSummary = ({
  title = "Your estimate",
  intro,
  rows,
  totalLabel = "Estimate",
  total,
}: {
  title?: string;
  intro?: ReactNode;
  rows: [label: ReactNode, value: string][];
  totalLabel?: string;
  total?: string;
}) => (
  <section className="rounded-[22px] bg-ago-sun p-5 lg:p-6">
    <h2 className="font-display text-xl font-extrabold tracking-[-0.02em]">{title}</h2>
    {intro && <p className="mt-1.5 text-[15px]">{intro}</p>}
    <dl className="mt-3 space-y-1.5 text-[15px]">
      {rows.map(([label, value], i) => (
        <div key={i} className="flex justify-between tabular-nums">
          <dt>{label}</dt>
          <dd>{value}</dd>
        </div>
      ))}
      {total && (
        <div className="flex items-baseline justify-between border-t border-ago-ink/15 pt-2.5">
          <dt className="font-bold">{totalLabel}</dt>
          <dd className="font-display text-[28px] font-extrabold tabular-nums">{total}</dd>
        </div>
      )}
    </dl>
  </section>
);

/** Success popup after a request is sent. */
export const ResultDialog = ({
  dialogRef,
  onClose,
  title = "We don hear you.",
  code,
  children,
}: {
  dialogRef: Ref<HTMLDivElement>;
  onClose: () => void;
  title?: string;
  code?: string;
  children: ReactNode;
}) => (
  <div
    className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
    role="presentation"
    onClick={onClose}
  >
    <div
      ref={dialogRef}
      role="dialog"
      aria-modal="true"
      aria-labelledby="service-result-title"
      className="max-h-[90dvh] w-full max-w-sm overflow-y-auto rounded-[28px] bg-white p-6 text-center font-friendly text-ago-ink"
      onClick={(e) => e.stopPropagation()}
    >
      <span className="mx-auto flex size-16 items-center justify-center rounded-full bg-ago-sun text-ago-green-deep motion-safe:animate-[ago-pop_500ms_cubic-bezier(0.2,0,0,1.4)_both]">
        <Check className="size-8" strokeWidth={3} aria-hidden />
      </span>
      <h2 id="service-result-title" className="mt-4 font-display text-[30px] font-extrabold tracking-[-0.03em]">
        {title}
      </h2>
      {code && (
        <p className="mx-auto mt-3 inline-flex flex-col items-center rounded-2xl border-2 border-dashed border-ago-line px-5 py-2">
          <span className="text-xs font-bold uppercase tracking-[0.08em] text-ago-muted">Tracking code</span>
          <span className="font-mono text-lg font-bold">{code}</span>
        </p>
      )}
      {children}
    </div>
  </div>
);

/** Whole-row on/off switch with a title and optional explanation. */
export const ToggleRow = ({
  checked,
  onChange,
  title,
  description,
  icon: Icon,
  className,
}: {
  checked: boolean;
  onChange: (next: boolean) => void;
  title: ReactNode;
  description?: ReactNode;
  icon?: LucideIcon;
  className?: string;
}) => (
  <label
    className={cn(
      "flex cursor-pointer items-center justify-between gap-4 rounded-2xl border border-ago-line bg-white p-4",
      className
    )}
  >
    <span className="flex items-start gap-3">
      {Icon && (
        <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-ago-green-tint text-ago-green-deep">
          <Icon className="size-5" aria-hidden />
        </span>
      )}
      <span>
        <span className="block font-bold">{title}</span>
        {description && <span className="block text-sm text-ago-muted">{description}</span>}
      </span>
    </span>
    <span className="relative shrink-0">
      <input
        type="checkbox"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        className="peer sr-only"
      />
      <span
        aria-hidden
        className="block h-7 w-12 rounded-full bg-ago-line transition-colors peer-checked:bg-ago-green peer-focus-visible:ring-4 peer-focus-visible:ring-ago-sun"
      />
      <span
        aria-hidden
        className="absolute left-1 top-1 size-5 rounded-full bg-white shadow transition-transform peer-checked:translate-x-5"
      />
    </span>
  </label>
);

/** − n + counter. */
export const Counter = ({
  value,
  onChange,
  min = 1,
  max = 99,
  label,
}: {
  value: number;
  onChange: (next: number) => void;
  min?: number;
  max?: number;
  label: string;
}) => (
  <div className="inline-flex items-center gap-1 rounded-full bg-white p-1 ring-1 ring-ago-green" role="group" aria-label={label}>
    <button
      type="button"
      aria-label={`Fewer ${label.toLowerCase()}`}
      disabled={value <= min}
      onClick={() => onChange(Math.max(min, value - 1))}
      className="flex size-10 items-center justify-center rounded-full text-xl font-bold text-ago-green-deep transition-transform hover:bg-ago-green-tint active:scale-[0.92] disabled:opacity-30"
    >
      −
    </button>
    <span className="min-w-10 text-center font-display text-2xl font-extrabold tabular-nums" aria-live="polite">
      {value}
    </span>
    <button
      type="button"
      aria-label={`More ${label.toLowerCase()}`}
      disabled={value >= max}
      onClick={() => onChange(Math.min(max, value + 1))}
      className="flex size-10 items-center justify-center rounded-full bg-ago-green text-xl font-bold text-white transition-transform hover:bg-ago-green-deep active:scale-[0.92] disabled:opacity-30"
    >
      +
    </button>
  </div>
);

/** Green "booked" confirmation shown at the top of a page after sending. */
export const BookedBanner = ({ code, children }: { code: string; children?: ReactNode }) => (
  <section
    role="status"
    className="mt-5 flex items-start gap-3 rounded-[22px] bg-ago-green-tint p-5 text-ago-green-deep"
  >
    <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-ago-green text-white">
      <Check className="size-5" strokeWidth={3} aria-hidden />
    </span>
    <div className="min-w-0 flex-1">
      <p className="font-display text-xl font-extrabold tracking-[-0.02em]">We don hear you.</p>
      <p className="mt-0.5 text-sm">
        Tracking code <span className="font-mono font-bold text-ago-ink">{code}</span>
      </p>
      {children}
    </div>
  </section>
);
