"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2, MailCheck, Send } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";

import { Button } from "@/components/ui/button";
import { Field, FieldDescription, FieldError, FieldLabel } from "@/components/ui/field";
import { Textarea } from "@/components/ui/textarea";
import { clientApi } from "@/lib/api/client";
import { sendMessage } from "@/lib/api/endpoints/users";
import { ApiError } from "@/lib/api/http";

const schema = z.object({
  message: z
    .string()
    .trim()
    .min(10, "Write at least a sentence (10 characters).")
    .max(5000, "Keep it under 5,000 characters."),
});
type Values = z.infer<typeof schema>;

/** Writes to another hitchhiker. The API emails it; the reply link leads back here. */
export function MessageForm({ username }: { username: string }) {
  const [sent, setSent] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const form = useForm<Values>({ resolver: zodResolver(schema), defaultValues: { message: "" } });
  const { errors, isSubmitting } = form.formState;

  async function onSubmit({ message }: Values) {
    setSubmitError(null);
    try {
      await sendMessage(clientApi(), username, message);
      setSent(true);
    } catch (error) {
      setSubmitError(
        error instanceof ApiError ? error.messages.join(" ") : "Could not send the message. Please try again.",
      );
    }
  }

  if (sent) {
    return (
      <div role="status" className="rounded-2xl border bg-card p-6 text-center">
        <MailCheck className="mx-auto size-10 text-sign" />
        <p className="mt-3 font-heading text-xl font-semibold">Message sent</p>
        <p className="mt-1 text-muted-foreground">{username} gets it by email and can reply through Hitchlog.</p>
        <Button asChild variant="outline" className="mt-5">
          <Link href={`/hitchhikers/${encodeURIComponent(username)}`}>Back to {username}</Link>
        </Button>
      </div>
    );
  }

  return (
    <form onSubmit={form.handleSubmit(onSubmit)} noValidate className="space-y-4">
      <Field data-invalid={!!errors.message}>
        <FieldLabel htmlFor="message">Your message</FieldLabel>
        <Textarea
          id="message"
          rows={8}
          placeholder={`Hi ${username}, I read about your trip and…`}
          aria-invalid={!!errors.message}
          className="min-h-48 text-base"
          {...form.register("message")}
        />
        <FieldDescription>
          {username} sees your username, not your email address, and replies through Hitchlog.
        </FieldDescription>
        <FieldError errors={[errors.message]} />
      </Field>
      {submitError && (
        <p role="alert" className="rounded-lg bg-destructive/10 p-3 text-sm text-destructive">
          {submitError}
        </p>
      )}
      <Button type="submit" size="lg" disabled={isSubmitting}>
        {isSubmitting ? <Loader2 className="animate-spin" /> : <Send />} Send message
      </Button>
    </form>
  );
}
