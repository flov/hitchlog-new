"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2 } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";

import { useAuth } from "@/components/auth/auth-provider";
import { GoogleSignIn } from "@/components/auth/google-sign-in";
import { Button } from "@/components/ui/button";
import { Field, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { ApiError, createApi } from "@/lib/api/http";
import { resendConfirmation, signIn } from "@/lib/api/endpoints/users";

const schema = z.object({
  email: z.email("Please enter your email address."),
  password: z.string().min(1, "Please enter your password."),
});

type Values = z.infer<typeof schema>;

export function LoginForm({ onSuccess, onNavigate }: { onSuccess?: () => void; onNavigate?: () => void }) {
  const { login } = useAuth();
  const [error, setError] = useState<string | null>(null);
  const [unconfirmed, setUnconfirmed] = useState(false);
  const form = useForm<Values>({ resolver: zodResolver(schema), defaultValues: { email: "", password: "" } });
  const { errors, isSubmitting } = form.formState;

  async function onSubmit(values: Values) {
    setError(null);
    setUnconfirmed(false);
    try {
      const { token } = await signIn(createApi(), values.email, values.password);
      if (!token) throw new ApiError(500, ["The API did not return a session token."]);
      const user = await login(token);
      toast.success(`Welcome back, ${user.username}!`);
      onSuccess?.();
    } catch (err) {
      const message = err instanceof ApiError ? err.message : "Could not log in. Please try again.";
      setError(message);
      setUnconfirmed(/confirm your email/i.test(message));
    }
  }

  async function resend() {
    try {
      await resendConfirmation(createApi(), form.getValues("email"));
      toast.success("We sent you a new confirmation email.");
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : "Could not send the email.");
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <GoogleSignIn onSignedIn={onSuccess} onNavigate={onNavigate} />
      <form onSubmit={form.handleSubmit(onSubmit)} noValidate>
        <FieldGroup>
          <Field data-invalid={!!errors.email}>
            <FieldLabel htmlFor="login-email">Email</FieldLabel>
            <Input id="login-email" type="email" autoComplete="email" {...form.register("email")} />
            <FieldError errors={[errors.email]} />
          </Field>
          <Field data-invalid={!!errors.password}>
            <div className="flex items-center justify-between">
              <FieldLabel htmlFor="login-password">Password</FieldLabel>
              <Link
                href="/forgot_password"
                className="text-sm text-muted-foreground underline-offset-4 hover:underline"
              >
                Forgot password?
              </Link>
            </div>
            <Input id="login-password" type="password" autoComplete="current-password" {...form.register("password")} />
            <FieldError errors={[errors.password]} />
          </Field>
          {error && (
            <div role="alert" className="rounded-lg bg-destructive/10 p-3 text-sm text-destructive">
              {error}
              {unconfirmed && (
                <button type="button" onClick={resend} className="ml-1 font-medium underline">
                  Resend confirmation email
                </button>
              )}
            </div>
          )}
          <Button type="submit" size="lg" disabled={isSubmitting}>
            {isSubmitting && <Loader2 className="animate-spin" />}
            Log in
          </Button>
          <p className="text-center text-sm text-muted-foreground">
            New here?{" "}
            <Link href="/register" className="font-medium text-foreground underline-offset-4 hover:underline">
              Create an account
            </Link>
          </p>
        </FieldGroup>
      </form>
    </div>
  );
}
