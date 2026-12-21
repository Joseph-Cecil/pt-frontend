import { useState, useEffect } from "react";
import { useAuth } from "@/auth/AuthProvider";
import { useNavigate, Link, useLocation } from "react-router-dom";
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

const StaffLoginPage = () => {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [returnTo, setReturnTo] = useState("/");

  useEffect(() => {
    const searchParams = new URLSearchParams(location.search);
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

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !password) {
      setError("Enter your email and password.");
      return;
    }
    setLoading(true);
    setError(null);

    try {
      await login(email.trim(), password);
      navigate(returnTo, { replace: true });
    } catch (e) {
      const err = e as { message?: string; response?: { data?: { message?: string } } };
      setError(
        err?.response?.data?.message ||
          err?.message ||
          "Sign in failed. Check your email and password, then try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthShell
      title="Ago! Who dey there?"
      subtitle="Vendors, riders and staff sign in here with email."
      footer={
        <>
          New vendor? <AuthLink to="/manage-shop">Open your shop</AuthLink>
        </>
      }
    >
      <p className="mb-6 rounded-2xl bg-ago-green-tint px-4 py-3 text-[15px] text-ago-green-deep">
        Shopping instead? <AuthLink to="/login">Use your WhatsApp number</AuthLink>
      </p>

      <form onSubmit={submit} className="space-y-5" noValidate>
        <AuthInput
          id="email"
          label="Email"
          type="email"
          placeholder="you@example.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
          autoComplete="email"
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

        {error && <AuthError message={error} />}

        <AuthButton type="submit" loading={loading} loadingLabel="Signing in…">
          Sign in
        </AuthButton>
      </form>
    </AuthShell>
  );
};

export default StaffLoginPage;
