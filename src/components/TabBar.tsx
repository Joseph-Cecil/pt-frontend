import { NavLink, useLocation } from "react-router-dom";
import { ClipboardList, Home, Store, User, type LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

type Tab = {
  to: string;
  label: string;
  icon: LucideIcon;
  end?: boolean;
  isActive?: (pathname: string) => boolean;
};

const TABS: Tab[] = [
  { to: "/", label: "Home", icon: Home, end: true },
  {
    to: "/search/areaName",
    label: "Shops",
    icon: Store,
    isActive: (pathname) =>
      pathname.startsWith("/search") || pathname.startsWith("/detail"),
  },
  {
    to: "/order-status",
    label: "Orders",
    icon: ClipboardList,
    isActive: (pathname) => pathname.startsWith("/order-status"),
  },
  {
    to: "/user-profile",
    label: "You",
    icon: User,
    isActive: (pathname) =>
      pathname.startsWith("/user-profile") ||
        pathname.startsWith("/settings") ||
        pathname.startsWith("/places") ||
        pathname.startsWith("/referral"),
  },
];

const TabBar = ({ activeOrders = 0 }: { activeOrders?: number }) => {
  const { pathname } = useLocation();

  return (
    <nav
      aria-label="Customer"
      className="fixed bottom-0 left-0 right-0 z-40 border-t border-ago-line bg-white font-friendly lg:hidden"
      style={{ paddingBottom: "env(safe-area-inset-bottom)" }}
    >
      <ul className="mx-auto grid max-w-lg grid-cols-4">
        {TABS.map((tab) => {
          const Icon = tab.icon;
          const badge = tab.to === "/order-status" ? activeOrders : 0;
          return (
            <li key={tab.to}>
              <NavLink
                to={tab.to}
                end={tab.end}
                aria-label={badge ? `${tab.label}, ${badge} in progress` : tab.label}
                className={() => {
                  const active = tab.isActive
                    ? tab.isActive(pathname)
                    : tab.end
                      ? pathname === tab.to
                      : pathname.startsWith(tab.to);
                  return cn(
                    "flex min-h-11 flex-col items-center justify-center gap-1 px-2 py-2 no-underline transition-transform duration-200 ease-classical active:scale-[0.96]",
                    active ? "text-ago-green-deep hover:text-ago-green-deep" : "text-ago-muted hover:text-ago-ink"
                  );
                }}
              >
                {() => {
                  const active = tab.isActive
                    ? tab.isActive(pathname)
                    : tab.end
                      ? pathname === tab.to
                      : pathname.startsWith(tab.to);
                  return (
                    <>
                      <span
                        className={cn(
                          "relative flex h-8 w-14 items-center justify-center rounded-full transition-colors duration-200",
                          active && "bg-ago-green-tint"
                        )}
                      >
                        <Icon className="size-[22px]" aria-hidden strokeWidth={active ? 2.25 : 1.75} />
                        {badge > 0 && (
                          <span
                            className="absolute right-2 top-0 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-ago-red px-1 text-[11px] font-bold leading-none text-white ring-2 ring-white tabular-nums"
                            aria-hidden
                          >
                            {badge > 9 ? "9+" : badge}
                          </span>
                        )}
                      </span>
                      <span className={cn("text-xs", active ? "font-bold" : "font-medium")}>
                        {tab.label}
                      </span>
                    </>
                  );
                }}
              </NavLink>
            </li>
          );
        })}
      </ul>
    </nav>
  );
};

export default TabBar;
