import { useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { AlertTriangle, KeyRound } from "lucide-react";
import { toast } from "sonner";
import apiClient from "@/api/apiClient";
import AuthShell from "@/components/auth/AuthShell";
import { AuthBackLink, AuthButton, AuthIcon, AuthInput } from "@/components/auth/AuthUi";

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
    } catch (error) {
      const err = error as { response?: { status?: number; data?: { message?: string } } };
      const status = err?.response?.status;
      const message = err?.response?.data?.message;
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
        <div className="rounded-[22px] bg-ago-sand px-5 py-10 text-center">
          <div className="flex justify-center">
            <AuthIcon icon={AlertTriangle} />
          </div>
          <h1 className="font-display text-[30px] font-extrabold tracking-[-0.03em]">
            {token ? "This link has expired" : "Reset link missing"}
          </h1>
          <p className="mt-3 text-pretty text-[15px] text-ago-muted">
            {token
              ? "Reset links work once and last an hour. Request a new one and we’ll email it straight away."
              : "This page needs a reset link from your email. Request one to continue."}
          </p>
          <AuthButton type="button" onClick={() => navigate("/forgot-password")} className="mt-6">
            Request a new link
          </AuthButton>
          <div className="mt-3">
            <AuthBackLink />
          </div>
        </div>
      </AuthShell>
    );
  }

  return (
    <AuthShell
      title="Choose a new password"
      subtitle="At least 8 characters, including a number."
    >
      <AuthIcon icon={KeyRound} />

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-5" noValidate>
        <AuthInput
          id="password"
          label="New password"
          type="password"
          autoComplete="new-password"
          error={errors.password?.message}
          {...register("password")}
        />

        <AuthInput
          id="confirmPassword"
          label="Confirm new password"
          type="password"
          autoComplete="new-password"
          error={errors.confirmPassword?.message}
          {...register("confirmPassword")}
        />

        <AuthButton type="submit" loading={isSubmitting} loadingLabel="Updating…">
          Update password
        </AuthButton>
      </form>

      <div className="mt-4 text-center">
        <AuthBackLink />
      </div>
    </AuthShell>
  );
};

export default ResetPasswordPage;
