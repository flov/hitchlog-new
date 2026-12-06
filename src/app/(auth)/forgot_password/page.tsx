import type { Metadata } from "next";

import { ForgotPasswordForm } from "@/components/auth/password-forms";

export const metadata: Metadata = { title: "Forgot password" };

export default function ForgotPasswordPage() {
  return (
    <>
      <h1 className="text-3xl font-semibold">Forgot your password?</h1>
      <p className="mt-2 mb-7 text-muted-foreground">
        Enter your email and we&apos;ll send you a link to set a new one.
      </p>
      <ForgotPasswordForm />
    </>
  );
}
