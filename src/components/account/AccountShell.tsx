import { useEffect, useRef, useState, type ReactNode } from "react";
import { Link, NavLink } from "react-router-dom";
import { ArrowLeft, UserRound } from "lucide-react";
import { cn } from "@/lib/utils";
import { PAGE_FRAME, PROSE, SIDEBAR_GRID, STICKY_ASIDE } from "@/components/layout/PageContainer";
import { ACCOUNT_MENU } from "./accountMenu";

type Props = {
  title: string;
  subtitle?: ReactNode;
  /** Where the back link goes; defaults to the You tab. */
  backTo?: string | null;
  backLabel?: string;
  /**
   * Left column on lg+: the account menu ("nav"), or a table of contents built
   * from the page's h2 headings ("contents") for long text pages.
   */
  aside?: "nav" | "contents";
  children: ReactNode;
  className?: string;
};

/** Account menu as a side list; the current page is highlighted. */
export const AccountNav = () => (
  <nav aria-label="Your account" className="space-y-1">
    <NavLink
      to="/user-profile"
      end
      className={({ isActive }) =>
        cn(
          "flex h-11 items-center gap-3 rounded-xl px-3 text-[15px] no-underline transition-colors",
          isActive ? "bg-ago-green-tint font-bold text-ago-green-deep" : "text-ago-ink hover:bg-ago-sand hover:text-ago-ink"
        )
      }
    >
      <UserRound className="size-[18px]" aria-hidden />
      You
    </NavLink>
    {ACCOUNT_MENU.map(({ to, label, icon: Icon }) => (
      <NavLink
        key={to}
        to={to}
        className={({ isActive }) =>
          cn(
            "flex h-11 items-center gap-3 rounded-xl px-3 text-[15px] no-underline transition-colors",
            isActive ? "bg-ago-green-tint font-bold text-ago-green-deep" : "text-ago-ink hover:bg-ago-sand hover:text-ago-ink"
          )
        }
      >
        <Icon className="size-[18px]" aria-hidden />
        {label}
      </NavLink>
    ))}
  </nav>
);

const slug = (text: string) =>
  text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");

/** "On this page" list from the h2s inside `root`; gives their sections ids. */
const ContentsNav = ({ root }: { root: React.RefObject<HTMLElement> }) => {
  const [items, setItems] = useState<{ id: string; label: string }[]>([]);

  useEffect(() => {
    const headings = Array.from(root.current?.querySelectorAll("h2") ?? []);
    setItems(
      headings.map((h) => {
        const target = (h.closest("section") as HTMLElement | null) ?? h;
        if (!target.id) target.id = slug(h.textContent || "");
        target.style.scrollMarginTop = "6rem";
        return { id: target.id, label: h.textContent || "" };
      })
    );
  }, [root]);

  if (items.length === 0) return null;
  return (
    <nav aria-label="On this page">
      <p className="px-3 text-xs font-bold uppercase tracking-[0.08em] text-ago-muted">On this page</p>
      <ul className="mt-2 space-y-1">
        {items.map((item) => (
          <li key={item.id}>
            <a
              href={`#${item.id}`}
              className="flex min-h-11 items-center rounded-xl px-3 text-[15px] text-ago-ink no-underline hover:bg-ago-sand hover:text-ago-ink"
            >
              {item.label}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
};

/**
 * White page frame for the You tab's sub-pages and the text pages: back link,
 * big title, content. On lg+ a side column holds the account menu or contents.
 */
const AccountShell = ({
  title,
  subtitle,
  backTo = "/user-profile",
  backLabel = "You",
  aside = "nav",
  children,
  className,
}: Props) => {
  const contentRef = useRef<HTMLDivElement>(null);

  return (
    <div className="w-full flex-1 bg-white font-friendly text-ago-ink">
      <div className={cn(PAGE_FRAME, SIDEBAR_GRID, "pb-12 pt-3")}>
        <aside className={cn("hidden lg:block lg:pt-14", STICKY_ASIDE)}>
          {aside === "contents" ? <ContentsNav root={contentRef} /> : <AccountNav />}
        </aside>
        <div ref={contentRef} className={cn("min-w-0", aside === "contents" ? PROSE : "max-w-3xl", className)}>
          {backTo && (
            <Link
              to={backTo}
              className="mb-2 inline-flex h-11 items-center gap-1.5 text-sm font-bold text-ago-green no-underline hover:text-ago-green-deep"
            >
              <ArrowLeft className="size-4" aria-hidden />
              {backLabel}
            </Link>
          )}
          <h1 className="text-balance font-display text-[34px] font-extrabold leading-[1.02] tracking-[-0.03em] sm:text-[44px]">
            {title}
          </h1>
          {subtitle && <p className="mt-2 text-pretty text-[15px] text-ago-muted sm:text-base">{subtitle}</p>}
          {children}
        </div>
      </div>
    </div>
  );
};

export default AccountShell;
