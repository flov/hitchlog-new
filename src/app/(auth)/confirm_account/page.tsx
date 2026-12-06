import type { Metadata } from "next";
import { Suspense } from "react";

import { ConfirmAccount } from "@/components/auth/confirm-account";

export const metadata: Metadata = { title: "Confirm your account" };

export default function ConfirmAccountPage() {
  return (
    <>
      <h1 className="mb-6 text-3xl font-semibold">Confirm your account</h1>
      <Suspense>
        <ConfirmAccount />
      </Suspense>
    </>
  );
}
