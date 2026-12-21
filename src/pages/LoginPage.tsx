import { useEffect, useMemo, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { AlertCircle, Loader2, MapPin } from "lucide-react";
import { m, useReducedMotion } from "framer-motion";
import { useAuth } from "@/auth/AuthProvider";
import AuthShell from "@/components/auth/AuthShell";
import { persistHomeAreaId, useGeoAreas } from "@/api/geoApi";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Alert, AlertDescription } from "@/components/ui/alert";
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
  const { sendOtp, verifyOtp, user } = useAuth();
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
          <Link to="/staff/login" className="text-gold-deep underline">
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
          className="space-y-4"
        >
          <div className="space-y-2">
            <Label className="kicker">WhatsApp number</Label>
            <div className="flex items-center gap-2.5 rounded-[4px] border border-gold bg-white px-3.5 py-3">
              <span className="font-heading text-base font-semibold">🇬🇭 +233</span>
              <span className="h-5 w-px bg-divider" aria-hidden />
              <input
                type="tel"
                inputMode="numeric"
                autoComplete="tel"
                placeholder="24 512 8890"
                value={localNumber}
                onChange={(e) => setLocalNumber(e.target.value.replace(/[^\d\s]/g, "").slice(0, 11))}
                className="min-h-0 min-w-0 flex-1 bg-transparent text-base tabular-nums outline-none"
                aria-label="WhatsApp number"
              />
            </div>
          </div>
          {showReferral ? (
            <div className="space-y-2">
              <Label htmlFor="referral-code" className="kicker">Referral code (optional)</Label>
              <Input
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
                className="font-mono uppercase"
              />
              <p className="text-xs text-ink/55">New here? ₵10 for you and ₵10 for your friend on your first delivered order.</p>
            </div>
          ) : (
            <button
              type="button"
              className="text-sm text-gold-deep underline"
              onClick={() => setShowReferral(true)}
            >
              Have a referral code?
            </button>
          )}
          {error && <ErrorNote reduceMotion={!!reduceMotion} message={error} />}
          <Button type="submit" disabled={loading} className="h-11 w-full">
            {loading ? <Spinner label="Sending…" /> : "Send my code on WhatsApp"}
          </Button>
          <p className="text-center text-sm text-ink/60">
            or{" "}
            <button
              type="button"
              className="text-gold-deep underline"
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
          className="space-y-4"
        >
          <p className="kicker">Then, the six digits</p>
          <p className="text-sm text-ink/70">
            We sent a code to +233 {e164Preview} by {channel === "sms" ? "SMS" : "WhatsApp"}.
          </p>
          <Input
            inputMode="numeric"
            autoComplete="one-time-code"
            maxLength={6}
            value={code}
            onChange={(e) => {
              const next = e.target.value.replace(/\D/g, "").slice(0, 6);
              setCode(next);
              if (next.length === 6) void submitCode(next);
            }}
            className="h-[52px] text-center font-heading text-2xl tabular-nums tracking-[0.4em]"
            aria-label="Six-digit code"
            autoFocus
          />
          <div className="flex gap-2" aria-hidden>
            {Array.from({ length: 6 }).map((_, i) => (
              <div
                key={i}
                className={cn(
                  "flex h-3 flex-1 rounded-[2px]",
                  code[i] ? "bg-gold" : "bg-divider"
                )}
              />
            ))}
          </div>
          {error && <ErrorNote reduceMotion={!!reduceMotion} message={error} />}
          <Button type="submit" disabled={loading || code.length !== 6} className="h-11 w-full">
            {loading ? <Spinner label="Checking…" /> : "Confirm code"}
          </Button>
          <p className="text-sm text-ink/60">
            {resendIn > 0 ? (
              <>
                Resend in{" "}
                <span className="tabular-nums">
                  0:{String(resendIn).padStart(2, "0")}
                </span>
              </>
            ) : (
              <button
                type="button"
                className="text-gold-deep underline"
                onClick={() => void requestCode(channel)}
                disabled={loading}
              >
                Resend code
              </button>
            )}
            {" · "}
            <button
              type="button"
              className="text-gold-deep underline"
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
          <p className="kicker">Last thing — where you dey?</p>
          <Input
            value={areaQuery}
            onChange={(e) => setAreaQuery(e.target.value)}
            placeholder="Type your area or landmark"
            className="h-11"
            aria-label="Search area"
          />
          <div className="max-h-56 overflow-auto rounded-[4px] border border-divider">
            {areasLoading && (
              <p className="px-3 py-3 text-sm text-ink/60">Loading areas…</p>
            )}
            {!areasLoading && filteredAreas.length === 0 && (
              <p className="px-3 py-3 text-sm text-ink/60">No area matches that.</p>
            )}
            {filteredAreas.map((area) => (
              <button
                key={area._id}
                type="button"
                onClick={() => setAreaId(area._id)}
                className={cn(
                  "flex w-full items-center gap-2 border-b border-divider px-3 py-3 text-left text-sm last:border-b-0",
                  areaId === area._id ? "bg-gold/10 text-gold-deep" : "hover:bg-ink/[0.04]"
                )}
              >
                <MapPin className="size-4 shrink-0 text-gold" aria-hidden />
                {area.name}
              </button>
            ))}
          </div>
          {error && <ErrorNote reduceMotion={!!reduceMotion} message={error} />}
          <Button type="submit" disabled={loading || !areaId} className="h-11 w-full">
            {loading ? <Spinner label="Saving…" /> : "Save my area"}
          </Button>
          {user?.homeAreaId ? null : (
            <p className="text-center text-xs text-ink/50">
              We use your area for delivery quotes — no map pin needed.
            </p>
          )}
        </form>
      )}
    </AuthShell>
  );
};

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
    initial={reduceMotion ? false : { opacity: 0, y: 8 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ duration: 0.2, ease: [0.2, 0, 0, 1] }}
  >
    <Alert variant="destructive">
      <AlertCircle className="size-4" aria-hidden />
      <AlertDescription>{message}</AlertDescription>
    </Alert>
  </m.div>
);

export default LoginPage;
