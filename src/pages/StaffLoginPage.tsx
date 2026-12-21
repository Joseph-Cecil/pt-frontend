import { useState, useEffect } from "react";
import { useAuth } from "@/auth/AuthProvider";
import { useNavigate, Link, useLocation } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Loader2, AlertCircle } from "lucide-react";
import { m, useReducedMotion } from "framer-motion";
import AuthShell from "@/components/auth/AuthShell";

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
  const reduceMotion = useReducedMotion();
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
      subtitle="Vendors, riders and staff sign in here. Shopping instead? Use your WhatsApp number."
      footer={
        <>
          New vendor?{" "}
          <Link to="/manage-shop" className="text-gold-deep underline">
            Open your shop
          </Link>
        </>
      }
    >
      <p className="mb-6 text-sm text-ink/70">
        Shopping instead?{" "}
        <Link to="/login" className="text-gold-deep underline">
          Use your WhatsApp number
        </Link>
      </p>

      <form onSubmit={submit} className="space-y-5" noValidate>
        <div className="space-y-2">
          <Label htmlFor="email" className="kicker">
            Email
          </Label>
          <Input
            id="email"
            type="email"
            placeholder="you@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            autoComplete="email"
            className="h-11"
          />
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between gap-3">
            <Label htmlFor="password" className="kicker">
              Password
            </Label>
            <Link
              to="/forgot-password"
              className="text-sm text-gold-deep underline"
            >
              Forgot it?
            </Link>
          </div>
          <Input
            id="password"
            type="password"
            placeholder="••••••••"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            autoComplete="current-password"
            className="h-11"
          />
        </div>

        {error && (
          <m.div
            initial={reduceMotion ? false : { opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.2, ease: [0.2, 0, 0, 1] }}
          >
            <Alert variant="destructive">
              <AlertCircle className="size-4" aria-hidden />
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          </m.div>
        )}

        <Button type="submit" disabled={loading} className="h-11 w-full">
          {loading ? (
            <>
              <Loader2 className="mr-2 size-4 animate-spin" aria-hidden />
              Signing in…
            </>
          ) : (
            "Sign in"
          )}
        </Button>
      </form>
    </AuthShell>
  );
};

export default StaffLoginPage;
