import { m, useReducedMotion } from "framer-motion";
import Logo from "@/components/Logo";
import { cn } from "@/lib/utils";

type AuthShellProps = {
  children: React.ReactNode;
  className?: string;
  /** Optional heading block rendered above the card */
  title?: string;
  subtitle?: string;
  footer?: React.ReactNode;
};

const AuthShell = ({
  children,
  className,
  title,
  subtitle,
  footer,
}: AuthShellProps) => {
  const reduceMotion = useReducedMotion();

  return (
    <div className="flex min-h-screen-safe items-center justify-center bg-paper px-4 py-12 text-ink">
      <main id="main-content" className="w-full max-w-md">
        <m.div
          initial={reduceMotion ? false : { opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, ease: [0.2, 0, 0, 1] }}
          className={cn("w-full", className)}
        >
          <div className="mb-8 flex flex-col items-center text-center">
            <Logo />
            {title && (
              <h1 className="mt-6 text-balance font-heading text-3xl font-semibold text-ink">
                {title}
              </h1>
            )}
            {subtitle && (
              <p className="mt-2 max-w-sm text-pretty text-ink/70">{subtitle}</p>
            )}
          </div>

          <div className="rounded-[4px] border border-divider bg-transparent p-8">
            {children}
          </div>

          {footer && (
            <div className="mt-8 text-center text-xs text-ink/50">{footer}</div>
          )}
        </m.div>
      </main>
    </div>
  );
};

export default AuthShell;
