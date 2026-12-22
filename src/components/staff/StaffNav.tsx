import { useEffect, useLayoutEffect, useRef, useState } from "react";
import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

export type StaffNavItem = { id: string; label: string; icon: LucideIcon; badge?: number };

/**
 * Thumb-reach section bar for phones (rider, vendor, handler). Fixed to the
 * bottom, safe-area aware; hidden from lg where the top tabs take over.
 */
export const StaffBottomNav = ({
  items,
  active,
  onChange,
  label,
}: {
  items: StaffNavItem[];
  active: string;
  onChange: (id: string) => void;
  label: string;
}) => (
  <nav
    aria-label={label}
    className="fixed inset-x-0 bottom-0 z-40 border-t border-ago-line bg-white font-friendly lg:hidden"
    style={{ paddingBottom: "env(safe-area-inset-bottom)" }}
  >
    <ul className="mx-auto grid max-w-lg" style={{ gridTemplateColumns: `repeat(${items.length}, minmax(0, 1fr))` }}>
      {items.map(({ id, label: text, icon: Icon, badge }) => {
        const on = id === active;
        return (
          <li key={id}>
            <button
              type="button"
              onClick={() => onChange(id)}
              aria-current={on ? "page" : undefined}
              aria-label={badge ? `${text}, ${badge} new` : text}
              className="flex h-16 w-full flex-col items-center justify-center gap-1 text-[13px] font-bold transition-colors active:bg-ago-sand"
            >
              <span
                className={cn(
                  "relative flex h-8 w-14 items-center justify-center rounded-full transition-colors",
                  on ? "bg-ago-green text-white" : "text-ago-ink"
                )}
              >
                <Icon className="size-5" strokeWidth={on ? 2.4 : 2} aria-hidden />
                {badge ? (
                  <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-ago-red px-1 text-xs font-bold tabular-nums text-white">
                    {badge > 99 ? "99+" : badge}
                  </span>
                ) : null}
              </span>
              <span className={on ? "text-ago-green-deep" : "text-ago-ink"}>{text}</span>
            </button>
          </li>
        );
      })}
    </ul>
  </nav>
);

/**
 * Horizontal tab row. The active tab is kept in view by moving scrollLeft only
 * (never the page), and edge fades show when there is more to scroll.
 */
export const ScrollTabs = ({
  tabs,
  active,
  onChange,
  label,
  variant = "underline",
  className,
}: {
  tabs: { id: string; label: string; badge?: number }[];
  active: string;
  onChange: (id: string) => void;
  label: string;
  variant?: "underline" | "pill";
  className?: string;
}) => {
  const rowRef = useRef<HTMLDivElement>(null);
  const [edges, setEdges] = useState({ left: false, right: false });

  const measure = () => {
    const el = rowRef.current;
    if (!el) return;
    setEdges({ left: el.scrollLeft > 4, right: el.scrollLeft + el.clientWidth < el.scrollWidth - 4 });
  };

  useLayoutEffect(() => {
    const row = rowRef.current;
    const tab = row?.querySelector<HTMLElement>(`[data-tab="${CSS.escape(active)}"]`);
    if (!row || !tab) return;
    const target = tab.offsetLeft - (row.clientWidth - tab.offsetWidth) / 2;
    row.scrollLeft = Math.max(0, Math.min(target, row.scrollWidth - row.clientWidth));
    measure();
  }, [active, tabs.length]);

  useEffect(() => {
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, []);

  return (
    <div className={cn("relative", className)}>
      <div
        ref={rowRef}
        role="tablist"
        aria-label={label}
        onScroll={measure}
        className={cn(
          "flex overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden",
          variant === "underline" ? "gap-1 border-b border-ago-line" : "gap-2 pb-1"
        )}
      >
        {tabs.map((t) => {
          const on = t.id === active;
          return (
            <button
              key={t.id}
              type="button"
              role="tab"
              data-tab={t.id}
              aria-selected={on}
              onClick={() => onChange(t.id)}
              className={cn(
                "inline-flex min-h-11 shrink-0 items-center gap-1.5 whitespace-nowrap text-[15px] transition-colors",
                variant === "underline"
                  ? cn("border-b-[3px] px-3", on ? "border-ago-green font-bold text-ago-green-deep" : "border-transparent font-medium text-ago-ink hover:text-ago-green-deep")
                  : cn("rounded-full px-4", on ? "bg-ago-green font-bold text-white" : "bg-ago-sand font-medium text-ago-ink hover:bg-ago-green-tint")
              )}
            >
              {t.label}
              {t.badge ? (
                <span className={cn("rounded-full px-1.5 text-xs font-bold tabular-nums", on && variant === "pill" ? "bg-white text-ago-green-deep" : "bg-ago-red text-white")}>
                  {t.badge}
                </span>
              ) : null}
            </button>
          );
        })}
      </div>
      <span aria-hidden className={cn("pointer-events-none absolute inset-y-0 left-0 w-8 bg-gradient-to-r from-white to-white/0 transition-opacity", edges.left ? "opacity-100" : "opacity-0")} />
      <span aria-hidden className={cn("pointer-events-none absolute inset-y-0 right-0 w-10 bg-gradient-to-l from-white to-white/0 transition-opacity", edges.right ? "opacity-100" : "opacity-0")} />
    </div>
  );
};
