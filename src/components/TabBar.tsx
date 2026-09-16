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

const TabBar = () => {
  const { pathname } = useLocation();

  return (
    <nav
      aria-label="Customer"
      className="fixed bottom-0 left-0 right-0 z-40 border-t border-divider bg-paper lg:hidden"
      style={{ paddingBottom: "env(safe-area-inset-bottom)" }}
    >
      <ul className="mx-auto grid max-w-lg grid-cols-4">
        {TABS.map((tab) => {
          const Icon = tab.icon;
          return (
            <li key={tab.to}>
              <NavLink
                to={tab.to}
                end={tab.end}
                aria-label={tab.label}
                className={() => {
                  const active = tab.isActive
                    ? tab.isActive(pathname)
                    : tab.end
                      ? pathname === tab.to
                      : pathname.startsWith(tab.to);
                  return cn(
                    "flex min-h-11 flex-col items-center justify-center gap-0.5 px-2 py-2 no-underline transition-transform duration-200 ease-classical active:scale-[0.96]",
                    active ? "text-gold-deep" : "text-ink/55"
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
                      <Icon
                        className={cn("size-5", active ? "text-gold" : "text-current")}
                        aria-hidden
                        strokeWidth={active ? 2.25 : 1.75}
                      />
                      <span className="text-[10px] uppercase tracking-[0.12em]">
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
