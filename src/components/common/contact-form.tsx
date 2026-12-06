"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2, MailCheck, Send } from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";

import { useCurrentUser } from "@/components/auth/auth-provider";
import { Button } from "@/components/ui/button";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { clientApi } from "@/lib/api/client";
import { sendContactForm } from "@/lib/api/endpoints/mails";
import { ApiError } from "@/lib/api/http";

const schema = z.object({
  name: z.string().trim().min(1, "Tell us your name.").max(100),
  email: z.email("Please enter a valid email address, so we can answer."),
  message: z.string().trim().min(10, "Write at least a sentence (10 characters).").max(5000),
});
type Values = z.infer<typeof schema>;

/** Writes to the people who run Hitchlog. Logged-in users get their name and email filled in. */
export function ContactForm() {
  const user = useCurrentUser();
  const [sent, setSent] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const form = useForm<Values>({
    resolver: zodResolver(schema),
    defaultValues: { name: user?.username ?? "", email: user?.email ?? "", message: "" },
  });
  const { errors, isSubmitting } = form.formState;

  async function onSubmit(values: Values) {
    setSubmitError(null);
    try {
      await sendContactForm(clientApi(), values);
      setSent(true);
    } catch (error) {
      setSubmitError(
        error instanceof ApiError ? error.messages.join(" ") : "Could not send your message. Please try again.",
      );
    }
  }

  if (sent) {
    return (
      <div role="status" className="rounded-2xl border bg-card p-8 text-center">
        <MailCheck className="mx-auto size-10 text-sign" />
        <p className="mt-3 font-heading text-xl font-semibold">Thanks, message received</p>
        <p className="mt-1 text-muted-foreground">We answer by email, usually within a few days.</p>
      </div>
    );
  }

  return (
    <form onSubmit={form.handleSubmit(onSubmit)} noValidate className="space-y-5 rounded-2xl border bg-card p-5 sm:p-6">
      <div className="grid gap-5 sm:grid-cols-2">
        <Field data-invalid={!!errors.name}>
          <FieldLabel htmlFor="contact-name">Name</FieldLabel>
          <Input id="contact-name" autoComplete="name" aria-invalid={!!errors.name} {...form.register("name")} />
          <FieldError errors={[errors.name]} />
        </Field>
        <Field data-invalid={!!errors.email}>
          <FieldLabel htmlFor="contact-email">Email</FieldLabel>
          <Input
            id="contact-email"
            type="email"
            autoComplete="email"
            aria-invalid={!!errors.email}
            {...form.register("email")}
          />
          <FieldError errors={[errors.email]} />
        </Field>
      </div>
      <Field data-invalid={!!errors.message}>
        <FieldLabel htmlFor="contact-message">Message</FieldLabel>
        <Textarea
          id="contact-message"
          rows={7}
          placeholder="A bug, an idea, a question about your data…"
          aria-invalid={!!errors.message}
          className="min-h-40"
          {...form.register("message")}
        />
        <FieldError errors={[errors.message]} />
      </Field>
      {submitError && (
        <p role="alert" className="rounded-lg bg-destructive/10 p-3 text-sm text-destructive">
          {submitError}
        </p>
      )}
      <Button type="submit" size="lg" disabled={isSubmitting}>
        {isSubmitting ? <Loader2 className="animate-spin" /> : <Send />} Send
      </Button>
    </form>
  );
}
