import { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { ArrowLeft, KeyRound, Loader2, AlertTriangle } from "lucide-react";
import { toast } from "sonner";
import apiClient from "@/api/apiClient";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import AuthShell from "@/components/auth/AuthShell";

const schema = z
  .object({
    password: z
      .string()
      .min(8, "Use at least 8 characters")
      .regex(/\d/, "Include at least one number"),
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

type FormValues = z.infer<typeof schema>;

const ResetPasswordPage = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const token = searchParams.get("token") || "";
  const [expired, setExpired] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({ resolver: zodResolver(schema) });

  const onSubmit = async (values: FormValues) => {
    try {
      await apiClient.post("/api/auth/reset-password", {
        token,
        password: values.password,
      });
      toast.success("Password updated", {
        description: "Sign in with your new password.",
      });
      navigate("/staff/login");
    } catch (error: any) {
      const status = error?.response?.status;
      const message = error?.response?.data?.message;
      if (status === 400) {
        setExpired(true);
        return;
      }
      toast.error(message || "Could not reset your password. Please try again.");
    }
  };

  if (!token || expired) {
    return (
      <AuthShell>
        <div className="text-center">
          <div className="mx-auto mb-5 flex size-14 items-center justify-center rounded-2xl bg-amber-50 text-amber-700">
            <AlertTriangle className="size-7" aria-hidden />
          </div>
          <h1 className="text-2xl font-semibold text-stone-900">
            {token ? "This link has expired" : "Reset link missing"}
          </h1>
          <p className="mt-3 text-pretty text-stone-600">
            {token
              ? "Reset links work once and last an hour. Request a new one and we’ll email it straight away."
              : "This page needs a reset link from your email. Request one to continue."}
          </p>
          <Button
            onClick={() => navigate("/forgot-password")}
            className="mt-6 h-11 w-full bg-gold-deep text-white hover:bg-gold-deep"
          >
            Request a new link
          </Button>
          <Link
            to="/staff/login"
            className="mt-5 inline-flex items-center gap-2 text-sm text-stone-600 hover:text-stone-900"
          >
            <ArrowLeft className="size-4" aria-hidden />
            Back to sign in
          </Link>
        </div>
      </AuthShell>
    );
  }

  return (
    <AuthShell
      title="Choose a new password"
      subtitle="At least 8 characters, including a number."
    >
      <div className="mb-5 flex size-12 items-center justify-center rounded-2xl bg-amber-50 text-gold-deep">
        <KeyRound className="size-6" aria-hidden />
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-5" noValidate>
        <div className="space-y-2">
          <Label htmlFor="password">New password</Label>
          <Input
            id="password"
            type="password"
            autoComplete="new-password"
            aria-invalid={!!errors.password}
            className="h-11"
            {...register("password")}
          />
          {errors.password && (
            <p className="text-sm text-red-600">{errors.password.message}</p>
          )}
        </div>

        <div className="space-y-2">
          <Label htmlFor="confirmPassword">Confirm new password</Label>
          <Input
            id="confirmPassword"
            type="password"
            autoComplete="new-password"
            aria-invalid={!!errors.confirmPassword}
            className="h-11"
            {...register("confirmPassword")}
          />
          {errors.confirmPassword && (
            <p className="text-sm text-red-600">{errors.confirmPassword.message}</p>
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
              Updating…
            </>
          ) : (
            "Update password"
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
    </AuthShell>
  );
};

export default ResetPasswordPage;
