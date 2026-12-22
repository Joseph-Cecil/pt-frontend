import { cn } from "@/lib/utils";
import { revealSection } from "@/lib/scroll";

type Stat = { label: string; value: React.ReactNode; hint?: string };

type StaffShellProps = {
  role: string;
  title: string;
  subtitle?: string;
  actions?: React.ReactNode;
  stats?: Stat[];
  maxWidthClassName?: string;
  children: React.ReactNode;
  className?: string;
};

/**
 * Staff chrome: black banner, yellow role pill, chunky stat tiles, white body.
 * Used by rider / handler / admin / vendor dashboards. Kept dense on purpose.
 */
const StaffShell = ({
  role,
  title,
  subtitle,
  actions,
  stats,
  maxWidthClassName = "max-w-3xl",
  children,
  className,
}: StaffShellProps) => {
  return (
    <div className={cn("min-h-screen-safe bg-white font-friendly text-ago-ink", className)}>
      <header className="bg-ago-ink px-4 pb-5 pt-4 text-white">
        <div className={cn("mx-auto", maxWidthClassName)}>
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <span className="inline-block rounded-full bg-ago-sun px-2.5 py-0.5 text-xs font-bold uppercase tracking-[0.06em] text-ago-ink">
                {role}
              </span>
              <h1 className="mt-2 text-balance font-display text-[28px] font-extrabold leading-tight tracking-[-0.03em] sm:text-4xl">
                {title}
              </h1>
              {subtitle ? (
                <p className="mt-1 text-pretty text-sm text-white/75">{subtitle}</p>
              ) : null}
            </div>
            {actions ? <div className="shrink-0">{actions}</div> : null}
          </div>
          {stats && stats.length > 0 ? (
            <div
              className={cn(
                "mt-4 grid gap-2",
                stats.length <= 2 && "grid-cols-2",
                stats.length === 3 && "grid-cols-3",
                stats.length >= 4 && "grid-cols-2 sm:grid-cols-3 lg:grid-cols-6"
              )}
            >
              {stats.map((s) => (
                <div key={s.label} className="min-w-0 rounded-2xl bg-white/10 px-3 py-2.5">
                  <p className="truncate text-[11px] font-bold uppercase tracking-[0.08em] text-white/60">
                    {s.label}
                  </p>
                  <p className="mt-0.5 truncate font-display text-2xl font-extrabold tabular-nums text-ago-sun sm:text-[28px]">
                    {s.value}
                  </p>
                  {s.hint ? <p className="truncate text-xs text-white/60">{s.hint}</p> : null}
                </div>
              ))}
            </div>
          ) : null}
        </div>
      </header>
      <div className={cn("mx-auto px-4 py-6", maxWidthClassName)}>{children}</div>
    </div>
  );
};

export const StaffTabs = ({
  tabs,
  active,
  onChange,
}: {
  tabs: { id: string; label: string }[];
  active: string;
  onChange: (id: string) => void;
}) => (
  <nav
    role="tablist"
    className="-mx-1 flex gap-1 overflow-x-auto px-1 pb-1 font-friendly text-sm [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
  >
    {tabs.map((t) => (
      <button
        key={t.id}
        type="button"
        role="tab"
        aria-selected={active === t.id}
        onClick={(e) => {
          onChange(t.id);
          revealSection(e.currentTarget.closest("nav"));
        }}
        className={cn(
          "h-10 shrink-0 rounded-full px-4 transition-colors sm:flex-1",
          active === t.id
            ? "bg-ago-green font-bold text-white"
            : "bg-ago-sand font-medium text-ago-ink hover:bg-ago-green-tint"
        )}
      >
        {t.label}
      </button>
    ))}
  </nav>
);

export default StaffShell;
