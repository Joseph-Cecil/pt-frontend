import { forwardRef, type ButtonHTMLAttributes, type InputHTMLAttributes, type ReactNode } from "react";
import { Link } from "react-router-dom";
import { m, useReducedMotion } from "framer-motion";
import { AlertCircle, ArrowLeft, Loader2, type LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

/** Building blocks shared by the sign-in, staff, forgot and reset password pages. */

type AuthInputProps = InputHTMLAttributes<HTMLInputElement> & {
  label: string;
  error?: string;
  /** Extra content on the label row, e.g. a "Forgot it?" link. */
  aside?: ReactNode;
};

export const AuthInput = forwardRef<HTMLInputElement, AuthInputProps>(
  ({ label, error, aside, id, className, ...props }, ref) => (
    <div>
      <div className="mb-2 flex items-center justify-between gap-3">
        <label htmlFor={id} className="text-sm font-bold">
          {label}
        </label>
        {aside}
      </div>
      <input
        ref={ref}
        id={id}
        aria-invalid={Boolean(error)}
        aria-describedby={error && id ? `${id}-error` : undefined}
        className={cn(
          "h-14 w-full rounded-2xl border-2 bg-white px-4 text-base outline-none transition-[border-color,box-shadow] placeholder:text-ago-muted focus:border-ago-green focus:ring-4 focus:ring-ago-green-tint",
          error ? "border-ago-red" : "border-ago-line",
          className
        )}
        {...props}
      />
      {error && (
        <p id={id ? `${id}-error` : undefined} className="mt-1.5 text-sm font-bold text-ago-red-deep">
          {error}
        </p>
      )}
    </div>
  )
);
AuthInput.displayName = "AuthInput";

type AuthButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  loading?: boolean;
  loadingLabel?: string;
};

/** Red primary action; the main thing to tap on an auth screen. */
export const AuthButton = ({
  loading,
  loadingLabel,
  disabled,
  className,
  children,
  ...props
}: AuthButtonProps) => (
  <button
    {...props}
    disabled={disabled || loading}
    className={cn(
      "flex h-12 w-full items-center justify-center rounded-xl bg-ago-red text-[15px] font-bold text-white transition-transform hover:bg-ago-red-deep active:scale-[0.97] disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:bg-ago-red",
      className
    )}
  >
    {loading ? (
      <>
        <Loader2 className="mr-2 size-4 animate-spin" aria-hidden />
        {loadingLabel}
      </>
    ) : (
      children
    )}
  </button>
);

export const AuthError = ({ message }: { message: string }) => {
  const reduceMotion = useReducedMotion();
  return (
    <m.div
      role="alert"
      initial={reduceMotion ? false : { opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2, ease: [0.2, 0, 0, 1] }}
      className="flex items-start gap-2.5 rounded-2xl bg-ago-red-tint px-4 py-3 text-sm font-bold text-ago-red-deep"
    >
      <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden />
      {message}
    </m.div>
  );
};

export const AuthBackLink = ({ to = "/staff/login", children = "Back to sign in" }: { to?: string; children?: ReactNode }) => (
  <Link
    to={to}
    className="inline-flex h-11 items-center gap-1.5 text-sm font-bold text-ago-green no-underline hover:text-ago-green-deep"
  >
    <ArrowLeft className="size-4" aria-hidden />
    {children}
  </Link>
);

/** Round icon badge above a message or form. */
export const AuthIcon = ({ icon: Icon, tone = "sun" }: { icon: LucideIcon; tone?: "sun" | "green" }) => (
  <div
    className={cn(
      "mb-5 flex size-14 items-center justify-center rounded-full",
      tone === "green" ? "bg-ago-green text-white" : "bg-ago-sun text-ago-ink"
    )}
  >
    <Icon className="size-7" aria-hidden />
  </div>
);

export const AuthLink = ({ to, children }: { to: string; children: ReactNode }) => (
  <Link to={to} className="font-bold text-ago-green no-underline hover:text-ago-green-deep">
    {children}
  </Link>
);
