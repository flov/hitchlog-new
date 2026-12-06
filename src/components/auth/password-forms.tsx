"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2, MailCheck } from "lucide-react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";

import { Button } from "@/components/ui/button";
import { Field, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { ApiError, createApi } from "@/lib/api/http";
import { requestPasswordReset, resetPassword } from "@/lib/api/endpoints/users";

const emailSchema = z.object({ email: z.email("Please enter a valid email address.") });

export function ForgotPasswordForm() {
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const form = useForm<z.infer<typeof emailSchema>>({
    resolver: zodResolver(emailSchema),
    defaultValues: { email: "" },
  });
  const { errors, isSubmitting } = form.formState;

  async function onSubmit({ email }: z.infer<typeof emailSchema>) {
    setError(null);
    try {
      await requestPasswordReset(createApi(), email);
      setSent(true);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Could not send the email. Please try again.");
    }
  }

  if (sent) {
    return (
      <div className="text-center" role="status">
        <MailCheck className="mx-auto size-10 text-sign" aria-hidden />
        <p className="mt-4 text-muted-foreground">
          If that email belongs to an account, we sent a link to reset your password. It works for 6 hours.
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={form.handleSubmit(onSubmit)} noValidate>
      <FieldGroup>
        <Field data-invalid={!!errors.email}>
          <FieldLabel htmlFor="email">Email</FieldLabel>
          <Input id="email" type="email" autoComplete="email" {...form.register("email")} />
          <FieldError errors={[errors.email]} />
        </Field>
        {error && (
          <div role="alert" className="rounded-lg bg-destructive/10 p-3 text-sm text-destructive">
            {error}
          </div>
        )}
        <Button type="submit" size="lg" disabled={isSubmitting}>
          {isSubmitting && <Loader2 className="animate-spin" />}
          Send reset link
        </Button>
        <Link href="/login" className="text-center text-sm text-muted-foreground hover:underline">
          Back to log in
        </Link>
      </FieldGroup>
    </form>
  );
}

const passwordSchema = z
  .object({ password: z.string().min(6, "At least 6 characters.").max(128), password_confirmation: z.string() })
  .refine((v) => v.password === v.password_confirmation, {
    path: ["password_confirmation"],
    message: "The passwords don't match.",
  });

export function ResetPasswordForm() {
  const router = useRouter();
  const token = useSearchParams().get("token");
  const [error, setError] = useState<string | null>(null);
  const form = useForm<z.infer<typeof passwordSchema>>({
    resolver: zodResolver(passwordSchema),
    defaultValues: { password: "", password_confirmation: "" },
  });
  const { errors, isSubmitting } = form.formState;

  if (!token) {
    return (
      <p className="text-muted-foreground">
        This link has no reset token. Open the link from the email again, or{" "}
        <Link href="/forgot_password" className="font-medium text-foreground underline">
          request a new one
        </Link>
        .
      </p>
    );
  }

  async function onSubmit(values: z.infer<typeof passwordSchema>) {
    setError(null);
    try {
      await resetPassword(createApi(), { reset_password_token: token!, ...values });
      toast.success("Password changed. Log in with your new password.");
      router.push("/login");
    } catch (err) {
      const message = err instanceof ApiError ? err.messages.join(" ") : "Could not change the password.";
      setError(
        /token/i.test(message) ? "This reset link has expired or was already used. Request a new one." : message,
      );
    }
  }

  return (
    <form onSubmit={form.handleSubmit(onSubmit)} noValidate>
      <FieldGroup>
        <Field data-invalid={!!errors.password}>
          <FieldLabel htmlFor="password">New password</FieldLabel>
          <Input id="password" type="password" autoComplete="new-password" {...form.register("password")} />
          <FieldError errors={[errors.password]} />
        </Field>
        <Field data-invalid={!!errors.password_confirmation}>
          <FieldLabel htmlFor="password_confirmation">Repeat new password</FieldLabel>
          <Input
            id="password_confirmation"
            type="password"
            autoComplete="new-password"
            {...form.register("password_confirmation")}
          />
          <FieldError errors={[errors.password_confirmation]} />
        </Field>
        {error && (
          <div role="alert" className="rounded-lg bg-destructive/10 p-3 text-sm text-destructive">
            {error}{" "}
            <Link href="/forgot_password" className="font-medium underline">
              Request a new link
            </Link>
          </div>
        )}
        <Button type="submit" size="lg" disabled={isSubmitting}>
          {isSubmitting && <Loader2 className="animate-spin" />}
          Change password
        </Button>
      </FieldGroup>
    </form>
  );
}
