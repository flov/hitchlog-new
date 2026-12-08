"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2, MailCheck } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { z } from "zod";

import { GoogleSignIn } from "@/components/auth/google-sign-in";
import { Button } from "@/components/ui/button";
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ApiError, createApi } from "@/lib/api/http";
import { signUp } from "@/lib/api/endpoints/users";
import { USER_GENDERS } from "@/lib/domain";

const schema = z
  .object({
    username: z
      .string()
      .min(2, "At least 2 characters.")
      .max(40, "At most 40 characters.")
      .regex(/^[A-Za-z\d_-]+$/, "Letters, numbers, - and _ only."),
    email: z.email("Please enter a valid email address."),
    password: z.string().min(6, "At least 6 characters.").max(128),
    password_confirmation: z.string(),
    gender: z.string(),
    date_of_birth: z
      .string()
      .refine((value) => !value || value < new Date().toISOString().slice(0, 10), "That date is in the future."),
  })
  .refine((values) => values.password === values.password_confirmation, {
    path: ["password_confirmation"],
    message: "The passwords don't match.",
  });

type Values = z.infer<typeof schema>;

export function RegisterForm() {
  const [error, setError] = useState<string | null>(null);
  const [sentTo, setSentTo] = useState<string | null>(null);
  const form = useForm<Values>({
    resolver: zodResolver(schema),
    defaultValues: { username: "", email: "", password: "", password_confirmation: "", gender: "", date_of_birth: "" },
  });
  const { errors, isSubmitting } = form.formState;

  async function onSubmit(values: Values) {
    setError(null);
    try {
      await signUp(createApi(), values);
      setSentTo(values.email);
    } catch (err) {
      setError(err instanceof ApiError ? err.messages.join(" ") : "Could not create your account. Please try again.");
    }
  }

  if (sentTo) {
    return (
      <div className="text-center" role="status">
        <MailCheck className="mx-auto size-10 text-sign" aria-hidden />
        <h2 className="mt-4 text-2xl font-semibold">Check your inbox</h2>
        <p className="mt-2 text-muted-foreground">
          We sent a confirmation link to <strong className="text-foreground">{sentTo}</strong>. Click it to activate
          your account, then log in.
        </p>
        <Button asChild variant="outline" className="mt-6">
          <Link href="/login">Go to log in</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      <GoogleSignIn />
      <form onSubmit={form.handleSubmit(onSubmit)} noValidate>
        <FieldGroup>
          <Field data-invalid={!!errors.username}>
            <FieldLabel htmlFor="username">Username</FieldLabel>
            <Input id="username" autoComplete="username" {...form.register("username")} />
            <FieldError errors={[errors.username]} />
          </Field>
          <Field data-invalid={!!errors.email}>
            <FieldLabel htmlFor="email">Email</FieldLabel>
            <Input id="email" type="email" autoComplete="email" {...form.register("email")} />
            <FieldError errors={[errors.email]} />
          </Field>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field data-invalid={!!errors.password}>
              <FieldLabel htmlFor="password">Password</FieldLabel>
              <Input id="password" type="password" autoComplete="new-password" {...form.register("password")} />
              <FieldError errors={[errors.password]} />
            </Field>
            <Field data-invalid={!!errors.password_confirmation}>
              <FieldLabel htmlFor="password_confirmation">Repeat password</FieldLabel>
              <Input
                id="password_confirmation"
                type="password"
                autoComplete="new-password"
                {...form.register("password_confirmation")}
              />
              <FieldError errors={[errors.password_confirmation]} />
            </Field>
          </div>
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
            Gender and age are optional. They only feed the anonymous statistics, like the gender balance on the road.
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
          <p className="text-center text-sm text-muted-foreground">
            Already have an account?{" "}
            <Link href="/login" className="font-medium text-foreground underline-offset-4 hover:underline">
              Log in
            </Link>
          </p>
        </FieldGroup>
      </form>
    </div>
  );
}
