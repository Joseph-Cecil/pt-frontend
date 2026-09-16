import { useState } from "react";
import { Link } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { ArrowLeft, Mail, Loader2, CheckCircle2 } from "lucide-react";
import { toast } from "sonner";
import apiClient from "@/api/apiClient";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import AuthShell from "@/components/auth/AuthShell";

const schema = z.object({
  email: z.string().email("Enter a valid email address"),
});

type FormValues = z.infer<typeof schema>;

const ForgotPasswordPage = () => {
  const [sent, setSent] = useState(false);
  const [submittedEmail, setSubmittedEmail] = useState("");

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({ resolver: zodResolver(schema) });

  const onSubmit = async (values: FormValues) => {
    try {
      await apiClient.post("/api/auth/forgot-password", values);
      setSubmittedEmail(values.email);
      setSent(true);
    } catch (error: any) {
      const status = error?.response?.status;
      toast.error(
        status === 429
          ? "Too many attempts. Wait a few minutes and try again."
          : "Could not send the reset link. Check your connection and try again."
      );
    }
  };

  return (
    <AuthShell
      title={sent ? undefined : "Forgot your password?"}
      subtitle={
        sent
          ? undefined
          : "Enter the email on your account and we’ll send a reset link."
      }
    >
      {sent ? (
        <div className="text-center">
          <div className="mx-auto mb-5 flex size-14 items-center justify-center rounded-2xl bg-amber-50 text-gold-deep">
            <CheckCircle2 className="size-7" aria-hidden />
          </div>
          <h1 className="text-2xl font-semibold text-stone-900">Check your email</h1>
          <p className="mt-3 text-pretty text-stone-600">
            If <span className="font-medium text-stone-900">{submittedEmail}</span> is
            registered, we’ve sent a link to reset your password.
          </p>
          <p className="mt-2 text-sm text-stone-500">
            The link works once and expires in an hour. Check spam if you don’t see it.
          </p>
          <Link
            to="/staff/login"
            className="mt-6 inline-flex items-center gap-2 font-medium text-gold-deep hover:text-gold-deep"
          >
            <ArrowLeft className="size-4" aria-hidden />
            Back to sign in
          </Link>
        </div>
      ) : (
        <>
          <div className="mb-5 flex size-12 items-center justify-center rounded-2xl bg-amber-50 text-gold-deep">
            <Mail className="size-6" aria-hidden />
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5" noValidate>
            <div className="space-y-2">
              <Label htmlFor="email">Email address</Label>
              <Input
                id="email"
                type="email"
                autoComplete="email"
                placeholder="you@example.com"
                aria-invalid={!!errors.email}
                className="h-11"
                {...register("email")}
              />
              {errors.email && (
                <p className="text-sm text-red-600">{errors.email.message}</p>
              )}
            </div>

            <Button
              type="submit"
              disabled={isSubmitting}
              className="h-11 w-full bg-gold-deep text-white hover:bg-gold-deep"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="mr-2 size-4 animate-spin" aria-hidden />
                  Sending…
                </>
              ) : (
                "Send reset link"
              )}
            </Button>
          </form>

          <div className="mt-6 text-center">
            <Link
              to="/staff/login"
              className="inline-flex items-center gap-2 text-sm text-stone-600 hover:text-stone-900"
            >
              <ArrowLeft className="size-4" aria-hidden />
              Back to sign in
            </Link>
          </div>
        </>
      )}
    </AuthShell>
  );
};

export default ForgotPasswordPage;
