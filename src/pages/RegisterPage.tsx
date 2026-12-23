import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "@/auth/AuthProvider";
import AuthShell from "@/components/auth/AuthShell";
import { AuthButton, AuthError, AuthInput, AuthLink } from "@/components/auth/AuthUi";

const isSafeReturnPath = (value: unknown): value is string =>
  typeof value === "string" && value.startsWith("/") && !value.startsWith("//");

const REFERRAL_STORAGE_KEY = "ago_referral_code";
const normalizeReferral = (value: string) =>
  value.replace(/[^a-z0-9]/gi, "").toUpperCase().slice(0, 32);

const RegisterPage = () => {
  const { register } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [name, setName] = useState("");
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
    if (isSafeReturnPath(fromQuery)) {
      setReturnTo(fromQuery);
    }
  }, [location]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (name.trim().length < 2) {
      setError("Enter your name.");
      return;
    }
    if (phoneNumber.replace(/\D/g, "").length < 9) {
      setError("Enter a valid Ghana phone number.");
      return;
    }
    if (password.length < 8 || !/\d/.test(password)) {
      setError("Password must be at least 8 characters and contain a number.");
      return;
    }
    setLoading(true);
    setError(null);
    try {
      await register(phoneNumber.trim(), password, {
        name: name.trim(),
        ...(referralCode.length >= 2 ? { referralCode } : {}),
      });
      localStorage.removeItem(REFERRAL_STORAGE_KEY);
      navigate(returnTo, { replace: true });
    } catch (err) {
      const e = err as { message?: string; response?: { data?: { message?: string } } };
      setError(
        e?.response?.data?.message ||
          e?.message ||
          "Could not create your account. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthShell
      title="Create your account"
      subtitle="Your name, phone number and a password — that's all you need."
      footer={
        <>
          Already have an account?{" "}
          <AuthLink to={returnTo !== "/" ? `/login?returnTo=${encodeURIComponent(returnTo)}` : "/login"}>
            Sign in
          </AuthLink>
        </>
      }
    >
      <form onSubmit={submit} className="space-y-5" noValidate>
        <AuthInput
          id="name"
          label="Full name"
          type="text"
          autoComplete="name"
          placeholder="Ama Serwaa"
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
        />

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
          placeholder="At least 8 characters, with a number"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
          autoComplete="new-password"
        />

        {referralCode && (
          <p className="text-sm text-ago-muted">
            Referral code <strong className="text-ago-ink">{referralCode}</strong> will be
            applied to your new account.
          </p>
        )}

        {error && <AuthError message={error} />}

        <AuthButton type="submit" loading={loading} loadingLabel="Creating account…">
          Create account
        </AuthButton>

        <p className="text-center text-sm text-ago-muted">
          You'll sign in with this phone number and password from now on.
        </p>
      </form>
    </AuthShell>
  );
};

export default RegisterPage;
