"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2 } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useSyncExternalStore } from "react";
import { Controller, useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";

import { useAuth } from "@/components/auth/auth-provider";
import { Button } from "@/components/ui/button";
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ApiError, createApi } from "@/lib/api/http";
import { completeGoogleSignUp } from "@/lib/api/endpoints/users";
import { USER_GENDERS } from "@/lib/domain";
import {
  clearGoogleSignup,
  getGoogleSignupSnapshot,
  getServerGoogleSignup,
  subscribeGoogleSignup,
  type GoogleSignupDraft,
} from "@/lib/google-signup";

const schema = z.object({
  username: z
    .string()
    .min(2, "At least 2 characters.")
    .max(40, "At most 40 characters.")
    .regex(/^[A-Za-z\d_-]+$/, "Letters, numbers, - and _ only."),
  gender: z.string(),
  date_of_birth: z
    .string()
    .refine((value) => !value || value < new Date().toISOString().slice(0, 10), "That date is in the future."),
});

type Values = z.infer<typeof schema>;

export function GoogleOnboardingForm() {
  const draft = useSyncExternalStore(subscribeGoogleSignup, getGoogleSignupSnapshot, getServerGoogleSignup);
  if (!draft) {
    return (
      <p className="text-muted-foreground">
        This step starts from Google sign-in.{" "}
        <Link href="/login" className="font-medium text-foreground underline-offset-4 hover:underline">
          Back to log in
        </Link>
      </p>
    );
  }
  return <OnboardingFields key={draft.signup_token} draft={draft} />;
}

function OnboardingFields({ draft }: { draft: GoogleSignupDraft }) {
  const router = useRouter();
  const { login } = useAuth();
  const [error, setError] = useState<string | null>(null);
  const form = useForm<Values>({
    resolver: zodResolver(schema),
    defaultValues: { username: draft.suggested_username, gender: "", date_of_birth: "" },
  });
  const { errors, isSubmitting } = form.formState;

  async function onSubmit(values: Values) {
    setError(null);
    try {
      const { token } = await completeGoogleSignUp(createApi(), draft.signup_token, {
        username: values.username,
        gender: values.gender || undefined,
        date_of_birth: values.date_of_birth || undefined,
      });
      if (!token) throw new ApiError(500, ["The API did not return a session token."]);
      const user = await login(token);
      clearGoogleSignup();
      toast.success(`Welcome, ${user.username}!`);
      router.push("/");
    } catch (err) {
      setError(err instanceof ApiError ? err.messages.join(" ") : "Could not finish creating your account.");
    }
  }

  return (
    <form onSubmit={form.handleSubmit(onSubmit)} noValidate>
      <FieldGroup>
        <p className="text-sm text-muted-foreground">
          Signing up as <strong className="text-foreground">{draft.email}</strong>
        </p>
        <Field data-invalid={!!errors.username}>
          <FieldLabel htmlFor="username">Username</FieldLabel>
          <Input id="username" autoComplete="username" {...form.register("username")} />
          <FieldError errors={[errors.username]} />
        </Field>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field>
            <FieldLabel htmlFor="gender">Gender</FieldLabel>
            <Controller
              control={form.control}
              name="gender"
              render={({ field }) => (
                <Select value={field.value} onValueChange={field.onChange}>
                  <SelectTrigger id="gender" className="w-full">
                    <SelectValue placeholder="Optional" />
                  </SelectTrigger>
                  <SelectContent>
                    {USER_GENDERS.map((g) => (
                      <SelectItem key={g.value} value={g.value}>
                        {g.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            />
          </Field>
          <Field data-invalid={!!errors.date_of_birth}>
            <FieldLabel htmlFor="date_of_birth">Date of birth</FieldLabel>
            <Input id="date_of_birth" type="date" {...form.register("date_of_birth")} />
            <FieldError errors={[errors.date_of_birth]} />
          </Field>
        </div>
        <FieldDescription className="-mt-3">
          Gender and age are optional. They only feed the anonymous statistics.
        </FieldDescription>
        {error && (
          <div role="alert" className="rounded-lg bg-destructive/10 p-3 text-sm text-destructive">
            {error}
          </div>
        )}
        <Button type="submit" size="lg" disabled={isSubmitting}>
          {isSubmitting && <Loader2 className="animate-spin" />}
          Create account
        </Button>
      </FieldGroup>
    </form>
  );
}
