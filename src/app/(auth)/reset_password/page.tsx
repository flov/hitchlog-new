import type { Metadata } from "next";
import { Suspense } from "react";

import { ResetPasswordForm } from "@/components/auth/password-forms";

export const metadata: Metadata = { title: "Set a new password" };

export default function ResetPasswordPage() {
  return (
    <>
      <h1 className="text-3xl font-semibold">Set a new password</h1>
      <p className="mt-2 mb-7 text-muted-foreground">Choose a password with at least 6 characters.</p>
      <Suspense>
        <ResetPasswordForm />
      </Suspense>
    </>
  );
}
