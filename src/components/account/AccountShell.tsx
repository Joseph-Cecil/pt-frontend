import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { cn } from "@/lib/utils";

type Props = {
  title: string;
  subtitle?: ReactNode;
  /** Where the back link goes; defaults to the You tab. */
  backTo?: string | null;
  backLabel?: string;
  children: ReactNode;
  className?: string;
};

/** White page frame for the You tab's sub-pages: back link, big title, content. */
const AccountShell = ({
  title,
  subtitle,
  backTo = "/user-profile",
  backLabel = "You",
  children,
  className,
}: Props) => (
  <div className="w-full flex-1 bg-white font-friendly text-ago-ink">
    <div className={cn("mx-auto w-full max-w-2xl px-4 pb-12 pt-3 sm:px-6", className)}>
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
);

export default AccountShell;
