import { useEffect, useMemo, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { AlertCircle, Check, Loader2, MapPin, MessageCircle, Search } from "lucide-react";
import { m, useReducedMotion } from "framer-motion";
import { useAuth } from "@/auth/AuthProvider";
import AuthShell from "@/components/auth/AuthShell";
import { persistHomeAreaId, useGeoAreas } from "@/api/geoApi";
import { cn } from "@/lib/utils";
import apiClient from "@/api/apiClient";

const isSafeReturnPath = (value: unknown): value is string =>
  typeof value === "string" && value.startsWith("/") && !value.startsWith("//");

const pathFromState = (from: unknown): string | null => {
  if (isSafeReturnPath(from)) return from;
  if (from && typeof from === "object" && "pathname" in from) {
    const loc = from as { pathname?: string; search?: string };
    const combined = `${loc.pathname || ""}${loc.search || ""}`;
    return isSafeReturnPath(combined) ? combined : null;
  }
  return null;
};

type Step = "number" | "code" | "area";

const REFERRAL_STORAGE_KEY = "ago_referral_code";

const normalizeReferral = (value: string) => value.replace(/[^a-z0-9]/gi, "").toUpperCase().slice(0, 32);

const LoginPage = () => {
  const { sendOtp, verifyOtp } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const reduceMotion = useReducedMotion();
  const { areas, isLoading: areasLoading } = useGeoAreas();

  const [step, setStep] = useState<Step>("number");
  const [localNumber, setLocalNumber] = useState("");
  const [channel, setChannel] = useState<"whatsapp" | "sms">("whatsapp");
  const [code, setCode] = useState("");
  const [areaId, setAreaId] = useState("");
  const [areaQuery, setAreaQuery] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [resendIn, setResendIn] = useState(0);
  const [returnTo, setReturnTo] = useState("/");
  const [referralCode, setReferralCode] = useState(
    () => localStorage.getItem(REFERRAL_STORAGE_KEY) || ""
  );
  const [showReferral, setShowReferral] = useState(() => Boolean(referralCode));

  useEffect(() => {
    const searchParams = new URLSearchParams(location.search);
    const ref = normalizeReferral(searchParams.get("ref") || "");
    if (ref) {
      localStorage.setItem(REFERRAL_STORAGE_KEY, ref);
      setReferralCode(ref);
      setShowReferral(true);
    }
    const fromQuery =
      searchParams.get("returnTo") || searchParams.get("returnUrl");
    const fromState = pathFromState(
      (location.state as { from?: unknown } | null)?.from
    );
    const returnPath = fromQuery || fromState;
    if (isSafeReturnPath(returnPath)) {
      setReturnTo(returnPath);
    }
  }, [location]);

  useEffect(() => {
    if (resendIn <= 0) return;
    const t = window.setInterval(() => setResendIn((s) => Math.max(0, s - 1)), 1000);
    return () => window.clearInterval(t);
  }, [resendIn]);

  const e164Preview = useMemo(() => {
    let digits = localNumber.replace(/\D/g, "");
    if (digits.startsWith("233") && digits.length > 9) digits = digits.slice(3);
    if (digits.startsWith("0")) digits = digits.slice(1);
    return digits.slice(0, 9);
  }, [localNumber]);

  const filteredAreas = useMemo(() => {
    const q = areaQuery.trim().toLowerCase();
    if (!q) return areas;
    return areas.filter(
      (a) =>
        a.name.toLowerCase().includes(q) ||
        a.slug.toLowerCase().includes(q) ||
        (a.aliases || []).some((al) => al.toLowerCase().includes(q))
    );
  }, [areas, areaQuery]);

  const finish = (homeAreaId?: string) => {
    if (homeAreaId) persistHomeAreaId(homeAreaId);
    navigate(returnTo, { replace: true });
  };

  const requestCode = async (nextChannel: "whatsapp" | "sms") => {
    setError(null);
    if (e164Preview.length !== 9) {
      setError("Enter your 9-digit WhatsApp number");
      return;
    }
    setLoading(true);
    try {
      await sendOtp(`0${e164Preview}`, nextChannel);
      setChannel(nextChannel);
      setStep("code");
      setResendIn(60);
      setCode("");
    } catch (e) {
      const err = e as { response?: { data?: { message?: string } }; message?: string };
      setError(err?.response?.data?.message || err?.message || "Could not send the code");
    } finally {
      setLoading(false);
    }
  };

  const submitCode = async (value: string) => {
    if (value.length !== 6 || loading) return;
    setLoading(true);
    setError(null);
    try {
      const signedIn = await verifyOtp(
        `0${e164Preview}`,
        value,
        undefined,
        referralCode.length >= 2 ? referralCode : undefined
      );
      localStorage.removeItem(REFERRAL_STORAGE_KEY);
      if (signedIn?.homeAreaId) {
        finish(signedIn.homeAreaId);
        return;
      }
      setStep("area");
    } catch (e) {
      const err = e as { response?: { data?: { message?: string } }; message?: string };
      setError(err?.response?.data?.message || err?.message || "That code is wrong or has expired");
    } finally {
      setLoading(false);
    }
  };

  const saveArea = async (id: string) => {
    if (!id) {
      setError("Pick the area we should bring am to");
      return;
    }
    setLoading(true);
    setError(null);
    try {
      await apiClient.put("/api/my/user", { homeAreaId: id });
      finish(id);
    } catch (e) {
      const err = e as { response?: { data?: { message?: string } }; message?: string };
      setError(err?.response?.data?.message || err?.message || "Could not save your area");
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthShell
      title="Ago! Who dey there?"
      subtitle="Give us the WhatsApp number wey you dey use. We go send one code — no password to remember."
      footer={
        <>
          Staff?{" "}
          <Link
            to="/staff/login"
            className="font-bold text-ago-green no-underline hover:text-ago-green-deep"
          >
            Sign in with email
          </Link>
        </>
      }
    >
      {step === "number" && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            void requestCode("whatsapp");
          }}
          className="space-y-5"
        >
          <div>
            <label htmlFor="wa-number" className="mb-2 block text-sm font-bold">
              WhatsApp number
            </label>
            <div className="flex h-14 items-center gap-3 rounded-2xl border-2 border-ago-line bg-white px-4 transition-[border-color,box-shadow] focus-within:border-ago-green focus-within:ring-4 focus-within:ring-ago-green-tint">
              <span className="shrink-0 font-bold tabular-nums">🇬🇭 +233</span>
              <span className="h-6 w-px bg-ago-line" aria-hidden />
              <input
                id="wa-number"
                type="tel"
                inputMode="numeric"
                autoComplete="tel"
                placeholder="24 512 8890"
                value={localNumber}
                onChange={(e) => setLocalNumber(e.target.value.replace(/[^\d\s]/g, "").slice(0, 11))}
                className="min-h-0 min-w-0 flex-1 bg-transparent text-lg tabular-nums outline-none placeholder:text-ago-muted"
              />
            </div>
          </div>
          {showReferral ? (
            <div className="rounded-2xl bg-ago-sun-tint p-4">
              <label htmlFor="referral-code" className="mb-2 block text-sm font-bold">
                Referral code <span className="font-medium text-ago-muted">(optional)</span>
              </label>
              <input
                id="referral-code"
                autoComplete="off"
                autoCapitalize="characters"
                value={referralCode}
                onChange={(e) => {
                  const next = normalizeReferral(e.target.value);
                  setReferralCode(next);
                  if (next) localStorage.setItem(REFERRAL_STORAGE_KEY, next);
                  else localStorage.removeItem(REFERRAL_STORAGE_KEY);
                }}
                className="h-12 w-full rounded-xl border border-ago-line bg-white px-3.5 font-mono text-base uppercase tracking-[0.12em] outline-none focus:border-ago-green focus:ring-4 focus:ring-ago-green-tint"
              />
              <p className="mt-2 text-[13px] text-ago-ink">
                New here? <strong>₵10 for you and ₵10 for your friend</strong> on your first delivered order.
              </p>
            </div>
          ) : (
            <button
              type="button"
              className="h-11 text-sm font-bold text-ago-green hover:text-ago-green-deep"
              onClick={() => setShowReferral(true)}
            >
              Have a referral code?
            </button>
          )}
          {error && <ErrorNote reduceMotion={!!reduceMotion} message={error} />}
          <PrimaryButton type="submit" disabled={loading}>
            {loading ? (
              <Spinner label="Sending…" />
            ) : (
              <>
                <MessageCircle className="mr-2 size-5" aria-hidden />
                Send my code on WhatsApp
              </>
            )}
          </PrimaryButton>
          <p className="text-center text-sm text-ago-muted">
            or{" "}
            <button
              type="button"
              className="h-11 font-bold text-ago-green hover:text-ago-green-deep"
              onClick={() => void requestCode("sms")}
              disabled={loading}
            >
              use SMS instead
            </button>
          </p>
        </form>
      )}

      {step === "code" && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            void submitCode(code);
          }}
          className="space-y-5"
        >
          <div>
            <p className="font-display text-xl font-extrabold tracking-[-0.02em]">
              Then, the six digits
            </p>
            <p className="mt-1 text-[15px] text-ago-muted">
              We sent a code to{" "}
              <strong className="tabular-nums text-ago-ink">+233 {e164Preview}</strong> by{" "}
              {channel === "sms" ? "SMS" : "WhatsApp"}.
            </p>
          </div>
          <input
            inputMode="numeric"
            autoComplete="one-time-code"
            maxLength={6}
            value={code}
            onChange={(e) => {
              const next = e.target.value.replace(/\D/g, "").slice(0, 6);
              setCode(next);
              if (next.length === 6) void submitCode(next);
            }}
            className="h-16 w-full rounded-2xl border-2 border-ago-line bg-white text-center font-display text-3xl font-extrabold tabular-nums tracking-[0.4em] outline-none focus:border-ago-green focus:ring-4 focus:ring-ago-green-tint"
            aria-label="Six-digit code"
            autoFocus
          />
          <div className="flex gap-2" aria-hidden>
            {Array.from({ length: 6 }).map((_, i) => (
              <div
                key={i}
                className={cn(
                  "h-2 flex-1 rounded-full transition-colors",
                  code[i] ? "bg-ago-green" : "bg-ago-line"
                )}
              />
            ))}
          </div>
          {error && <ErrorNote reduceMotion={!!reduceMotion} message={error} />}
          <PrimaryButton type="submit" disabled={loading || code.length !== 6}>
            {loading ? <Spinner label="Checking…" /> : "Confirm code"}
          </PrimaryButton>
          <p className="flex flex-wrap items-center justify-center gap-x-1 text-sm text-ago-muted">
            {resendIn > 0 ? (
              <span className="flex h-11 items-center">
                Resend in{" "}
                <span className="ml-1 font-bold tabular-nums text-ago-ink">
                  0:{String(resendIn).padStart(2, "0")}
                </span>
              </span>
            ) : (
              <button
                type="button"
                className="h-11 font-bold text-ago-green hover:text-ago-green-deep"
                onClick={() => void requestCode(channel)}
                disabled={loading}
              >
                Resend code
              </button>
            )}
            <span aria-hidden>·</span>
            <button
              type="button"
              className="h-11 font-bold text-ago-green hover:text-ago-green-deep"
              onClick={() => {
                setStep("number");
                setError(null);
              }}
            >
              Change number
            </button>
          </p>
        </form>
      )}

      {step === "area" && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            void saveArea(areaId);
          }}
          className="space-y-4"
        >
          <div>
            <p className="font-display text-xl font-extrabold tracking-[-0.02em]">
              Last thing — where you dey?
            </p>
            <p className="mt-1 text-[15px] text-ago-muted">
              We use your area for delivery quotes — no map pin needed.
            </p>
          </div>
          <div className="flex h-12 items-center gap-2.5 rounded-xl border-2 border-ago-line bg-white px-3.5 focus-within:border-ago-green focus-within:ring-4 focus-within:ring-ago-green-tint">
            <Search className="size-5 shrink-0 text-ago-muted" aria-hidden />
            <input
              value={areaQuery}
              onChange={(e) => setAreaQuery(e.target.value)}
              placeholder="Type your area or landmark"
              className="min-w-0 flex-1 bg-transparent text-base outline-none placeholder:text-ago-muted"
              aria-label="Search area"
            />
          </div>
          <div
            className="max-h-64 overflow-auto rounded-2xl border border-ago-line p-1.5"
            role="radiogroup"
            aria-label="Your area"
          >
            {areasLoading && (
              <p className="px-3 py-3 text-sm text-ago-muted">Loading areas…</p>
            )}
            {!areasLoading && filteredAreas.length === 0 && (
              <p className="px-3 py-3 text-sm text-ago-muted">No area matches that.</p>
            )}
            {filteredAreas.map((area) => {
              const on = areaId === area._id;
              return (
                <button
                  key={area._id}
                  type="button"
                  role="radio"
                  aria-checked={on}
                  onClick={() => setAreaId(area._id)}
                  className={cn(
                    "flex h-12 w-full items-center gap-2.5 rounded-xl px-3 text-left text-[15px] transition-colors",
                    on ? "bg-ago-green-tint font-bold text-ago-green-deep" : "hover:bg-ago-sand"
                  )}
                >
                  <MapPin
                    className={cn("size-4 shrink-0", on ? "text-ago-green" : "text-ago-muted")}
                    aria-hidden
                  />
                  <span className="flex-1">{area.name}</span>
                  {on && <Check className="size-4 text-ago-green" aria-hidden />}
                </button>
              );
            })}
          </div>
          {error && <ErrorNote reduceMotion={!!reduceMotion} message={error} />}
          <PrimaryButton type="submit" disabled={loading || !areaId}>
            {loading ? <Spinner label="Saving…" /> : "Save my area"}
          </PrimaryButton>
        </form>
      )}
    </AuthShell>
  );
};

const PrimaryButton = ({
  className,
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement>) => (
  <button
    {...props}
    className={cn(
      "flex h-12 w-full items-center justify-center rounded-xl bg-ago-red text-[15px] font-bold text-white transition-transform hover:bg-ago-red-deep active:scale-[0.97] disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:bg-ago-red",
      className
    )}
  />
);

const Spinner = ({ label }: { label: string }) => (
  <>
    <Loader2 className="mr-2 size-4 animate-spin" aria-hidden />
    {label}
  </>
);

const ErrorNote = ({
  message,
  reduceMotion,
}: {
  message: string;
  reduceMotion: boolean;
}) => (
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

export default LoginPage;
