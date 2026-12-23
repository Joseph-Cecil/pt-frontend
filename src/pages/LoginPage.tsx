import { useEffect, useState } from "react";
import { useLocation, useNavigate, Link } from "react-router-dom";
import { useAuth } from "@/auth/AuthProvider";
import AuthShell from "@/components/auth/AuthShell";
import { AuthButton, AuthError, AuthInput, AuthLink } from "@/components/auth/AuthUi";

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

const REFERRAL_STORAGE_KEY = "ago_referral_code";
const normalizeReferral = (value: string) =>
  value.replace(/[^a-z0-9]/gi, "").toUpperCase().slice(0, 32);

const LoginPage = () => {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [phoneNumber, setPhoneNumber] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [returnTo, setReturnTo] = useState("/");
  const [referralCode, setReferralCode] = useState(
    () => localStorage.getItem(REFERRAL_STORAGE_KEY) || ""
  );

  useEffect(() => {
    const searchParams = new URLSearchParams(location.search);
    const ref = normalizeReferral(searchParams.get("ref") || "");
    if (ref) {
      localStorage.setItem(REFERRAL_STORAGE_KEY, ref);
      setReferralCode(ref);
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

  const registerTo = `/register${
    referralCode || returnTo !== "/"
      ? `?${[
          referralCode ? `ref=${encodeURIComponent(referralCode)}` : "",
          returnTo !== "/" ? `returnTo=${encodeURIComponent(returnTo)}` : "",
        ]
          .filter(Boolean)
          .join("&")}`
      : ""
  }`;

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!phoneNumber.trim() || !password) {
      setError("Enter your phone number and password.");
      return;
    }
    setLoading(true);
    setError(null);
    try {
      await login(phoneNumber.trim(), password);
      localStorage.removeItem(REFERRAL_STORAGE_KEY);
      navigate(returnTo, { replace: true });
    } catch (err) {
      const e = err as { message?: string; response?: { data?: { message?: string } } };
      setError(
        e?.response?.data?.message ||
          e?.message ||
          "Sign in failed. Check your phone number and password, then try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthShell
      title="Ago! Who dey there?"
      subtitle="Sign in with the phone number and password on your account."
      footer={
        <>
          New here?{" "}
          <AuthLink to={registerTo}>Create an account</AuthLink>
          <br />
          Staff?{" "}
          <Link to="/staff/login" className="font-bold text-ago-green no-underline hover:text-ago-green-deep">
            Sign in with email
          </Link>
        </>
      }
    >
      <form onSubmit={submit} className="space-y-5" noValidate>
        <AuthInput
          id="phone"
          label="Phone number"
          type="tel"
          inputMode="tel"
          autoComplete="tel"
          placeholder="024 512 8890"
          value={phoneNumber}
          onChange={(e) => setPhoneNumber(e.target.value)}
          required
        />

        <AuthInput
          id="password"
          label="Password"
          type="password"
          placeholder="••••••••"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
          autoComplete="current-password"
          aside={
            <Link
              to="/forgot-password"
              className="text-sm font-bold text-ago-green no-underline hover:text-ago-green-deep"
            >
              Forgot it?
            </Link>
          }
        />

        {referralCode && (
          <p className="text-sm text-ago-muted">
            Referral code <strong className="text-ago-ink">{referralCode}</strong> will be
            applied when you create your account.
          </p>
        )}

        {error && <AuthError message={error} />}

        <AuthButton type="submit" loading={loading} loadingLabel="Signing in…">
          Sign in
        </AuthButton>
      </form>
    </AuthShell>
  );
};

export default LoginPage;
