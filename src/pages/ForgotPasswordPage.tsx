import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Mail, MailCheck } from "lucide-react";
import { toast } from "sonner";
import apiClient from "@/api/apiClient";
import AuthShell from "@/components/auth/AuthShell";
import { AuthBackLink, AuthButton, AuthIcon, AuthInput } from "@/components/auth/AuthUi";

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
    } catch (error) {
      const status = (error as { response?: { status?: number } })?.response?.status;
      toast.error(
        status === 429
          ? "Too many attempts. Wait a few minutes and try again."
          : "Could not send the reset link. Check your connection and try again."
      );
    }
  };

  if (sent) {
    return (
      <AuthShell>
        <div className="rounded-[22px] bg-ago-sand px-5 py-10 text-center">
          <div className="flex justify-center">
            <AuthIcon icon={MailCheck} tone="green" />
          </div>
          <h1 className="font-display text-[30px] font-extrabold tracking-[-0.03em]">
            Check your email
          </h1>
          <p className="mt-3 text-pretty text-[15px]">
            If <strong>{submittedEmail}</strong> is registered, we’ve sent a link to reset your
            password.
          </p>
          <p className="mt-2 text-sm text-ago-muted">
            The link works once and expires in an hour. Check spam if you don’t see it.
          </p>
          <div className="mt-4">
            <AuthBackLink />
          </div>
        </div>
      </AuthShell>
    );
  }

  return (
    <AuthShell
      title="Forgot your password?"
      subtitle="Enter the email on your account and we’ll send a reset link."
    >
      <AuthIcon icon={Mail} />

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-5" noValidate>
        <AuthInput
          id="email"
          label="Email address"
          type="email"
          autoComplete="email"
          placeholder="you@example.com"
          error={errors.email?.message}
          {...register("email")}
        />

        <AuthButton type="submit" loading={isSubmitting} loadingLabel="Sending…">
          Send reset link
        </AuthButton>
      </form>

      <div className="mt-4 text-center">
        <AuthBackLink />
      </div>
    </AuthShell>
  );
};

export default ForgotPasswordPage;
