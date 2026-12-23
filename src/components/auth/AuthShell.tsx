import { m, useReducedMotion } from "framer-motion";
import { Bike, KeyRound, Store } from "lucide-react";
import Logo from "@/components/Logo";
import FallbackImage from "@/components/FallbackImage";
import { cn } from "@/lib/utils";

type AuthShellProps = {
  children: React.ReactNode;
  className?: string;
  /** Optional heading block rendered above the form */
  title?: string;
  subtitle?: string;
  footer?: React.ReactNode;
};

const PROMISES = [
  { icon: KeyRound, label: "No password to remember" },
  { icon: Store, label: "Big shops and small stalls" },
  { icon: Bike, label: "We bring am to your gate" },
];

/** Split auth layout: green brand panel (desktop) beside a clean white form. */
const AuthShell = ({
  children,
  className,
  title,
  subtitle,
  footer,
}: AuthShellProps) => {
  const reduceMotion = useReducedMotion();

  return (
    <div className="min-h-screen-safe bg-white font-friendly text-ago-ink lg:grid lg:grid-cols-2">
      {/* Brand panel (desktop) */}
      <aside className="hidden p-6 lg:flex">
        <div className="flex w-full flex-col gap-8 rounded-[32px] bg-ago-green p-10 text-white xl:p-12">
          <Logo tone="dark" className="text-[32px]" />
          <div>
            <p className="font-display text-5xl font-extrabold leading-[0.98] tracking-[-0.035em] xl:text-6xl">
              Ugo Deliver,
              <br />
              <span className="text-ago-sun">Yeah, AgoDeliver.</span>
            </p>
            <p className="mt-4 max-w-md text-lg leading-relaxed">
              Anything from anyone in Accra — the chop bar, the market stall, the gas spot.
            </p>
          </div>
          <div className="min-h-[200px] flex-1 overflow-hidden rounded-3xl">
            <FallbackImage
              srcs={["/home/hero-3.webp"]}
              className="size-full object-cover"
              fallback={<div className="size-full bg-ago-green-soft" />}
            />
          </div>
          <ul className="flex flex-wrap gap-2">
            {PROMISES.map(({ icon: Icon, label }) => (
              <li
                key={label}
                className="flex items-center gap-2 rounded-full bg-ago-green-deep px-3.5 py-2 text-sm font-bold"
              >
                <Icon className="size-4 text-ago-sun" aria-hidden />
                {label}
              </li>
            ))}
          </ul>
        </div>
      </aside>

      <main
        id="main-content"
        className="flex min-h-screen-safe flex-col px-4 py-4 sm:px-8 lg:items-center lg:justify-center lg:py-12"
      >
        <m.div
          initial={reduceMotion ? false : { opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, ease: [0.2, 0, 0, 1] }}
          className={cn("mx-auto w-full max-w-md", className)}
        >
          {/* Brand card (phone / tablet) */}
          <div className="mb-8 rounded-[28px] bg-ago-green p-5 text-white lg:hidden">
            <Logo tone="dark" />
            <p className="mt-3 font-display text-2xl font-extrabold leading-tight tracking-[-0.02em]">
              Ugo Deliver, Yeah, <span className="text-ago-sun">AgoDeliver.</span>
            </p>
          </div>

          {(title || subtitle) && (
            <div className="mb-6">
              {title && (
                <h1 className="text-balance font-display text-[34px] font-extrabold leading-[1.02] tracking-[-0.03em] sm:text-[40px]">
                  {title}
                </h1>
              )}
              {subtitle && (
                <p className="mt-2 text-pretty text-[15px] leading-relaxed text-ago-muted sm:text-base">
                  {subtitle}
                </p>
              )}
            </div>
          )}

          {children}

          {footer && (
            <div className="mt-10 border-t border-ago-line pt-5 text-center text-sm text-ago-muted">
              {footer}
            </div>
          )}
        </m.div>
      </main>
    </div>
  );
};

export default AuthShell;
