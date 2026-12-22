import { cn } from "@/lib/utils";
import { revealSection } from "@/lib/scroll";
import { PAGE_FRAME } from "@/components/layout/PageContainer";
import { StatStrip } from "./StaffUi";

type Stat = { label: string; value: React.ReactNode; hint?: string };

type StaffShellProps = {
  role: string;
  title: string;
  subtitle?: string;
  actions?: React.ReactNode;
  stats?: Stat[];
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
  children,
  className,
}: StaffShellProps) => {
  return (
    <div className={cn("flex-1 bg-white font-friendly text-ago-ink", className)}>
      <header className="bg-ago-ink pb-4 pt-3 text-white sm:pb-5 sm:pt-4">
        <div className={PAGE_FRAME}>
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <span className="inline-block rounded-full bg-ago-sun px-2.5 py-0.5 text-xs font-bold uppercase tracking-[0.06em] text-ago-ink">
                {role}
              </span>
              <h1 className="mt-1.5 text-balance font-display text-[26px] font-extrabold leading-tight tracking-[-0.03em] sm:mt-2 sm:text-4xl">
                {title}
              </h1>
              {subtitle ? (
                <p className="mt-1 line-clamp-2 text-pretty text-sm text-ago-line sm:line-clamp-none">{subtitle}</p>
              ) : null}
            </div>
            {actions ? <div className="shrink-0">{actions}</div> : null}
          </div>
          {stats && stats.length > 0 ? <StatStrip stats={stats} /> : null}
        </div>
      </header>
      <div className={cn(PAGE_FRAME, "py-6")}>{children}</div>
    </div>
  );
};

export const StaffTabs = ({
  tabs,
  active,
  onChange,
  className,
}: {
  tabs: { id: string; label: string }[];
  active: string;
  onChange: (id: string) => void;
  className?: string;
}) => (
  <nav
    role="tablist"
    className={cn("-mx-1 flex gap-1 overflow-x-auto px-1 pb-1 font-friendly text-sm [scrollbar-width:none] lg:max-w-2xl [&::-webkit-scrollbar]:hidden", className)}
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
          "h-11 shrink-0 rounded-full px-4 text-[15px] transition-colors sm:flex-1",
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
