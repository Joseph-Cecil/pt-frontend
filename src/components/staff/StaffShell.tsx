import { cn } from "@/lib/utils";

type Stat = { label: string; value: string; hint?: string };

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
 * Classical staff chrome: ink banner, gold kickers, tabular stats, paper body.
 * Used by rider / handler / admin / vendor dashboards.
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
    <div className={cn("min-h-screen-safe bg-paper text-ink", className)}>
      <header className="border-b border-ink bg-ink px-4 py-5 text-paper">
        <div className={cn("mx-auto", maxWidthClassName)}>
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <p className="text-[11px] uppercase tracking-[0.16em] text-gold">{role}</p>
              <h1 className="mt-1 text-balance font-heading text-3xl font-semibold">{title}</h1>
              {subtitle ? (
                <p className="mt-1 text-pretty text-sm text-paper/70">{subtitle}</p>
              ) : null}
            </div>
            {actions ? <div className="shrink-0">{actions}</div> : null}
          </div>
          {stats && stats.length > 0 ? (
            <div
              className={cn(
                "mt-5 grid gap-3 border-t border-paper/15 pt-4",
                stats.length <= 2 && "grid-cols-2",
                stats.length === 3 && "grid-cols-3",
                stats.length >= 4 && "grid-cols-2 sm:grid-cols-3 lg:grid-cols-6"
              )}
            >
              {stats.map((s) => (
                <div key={s.label}>
                  <p className="text-[11px] uppercase tracking-[0.12em] text-paper/50">{s.label}</p>
                  <p className="mt-0.5 font-heading text-2xl font-semibold tabular-nums sm:text-3xl">
                    {s.value}
                  </p>
                  {s.hint ? <p className="text-xs text-paper/50">{s.hint}</p> : null}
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
  <nav className="flex gap-1 overflow-x-auto border-b border-divider text-sm">
    {tabs.map((t) => (
      <button
        key={t.id}
        type="button"
        onClick={() => onChange(t.id)}
        className={cn(
          "shrink-0 border-b-2 px-3 py-3 font-heading sm:flex-1",
          active === t.id
            ? "border-gold text-gold-deep"
            : "border-transparent text-ink/50 hover:text-ink"
        )}
      >
        {t.label}
      </button>
    ))}
  </nav>
);

export default StaffShell;
