import type { Metadata } from "next";
import { Suspense } from "react";

import { ContactForm } from "@/components/common/contact-form";
import { Skeleton } from "@/components/ui/skeleton";

export const metadata: Metadata = {
  title: "Contact",
  description: "Found a bug, have an idea or a question about your data? Write to the people behind Hitchlog.",
};

export default function ContactPage() {
  return (
    <div className="mx-auto max-w-2xl px-4 py-14 sm:px-6">
      <p className="text-xs font-semibold tracking-[0.18em] text-terracotta uppercase">Contact</p>
      <h1 className="mt-2 text-4xl font-semibold sm:text-5xl">Say hello</h1>
      <p className="mt-4 text-lg text-muted-foreground">
        Hitchlog is run by hitchhikers in their spare time. Found a bug, have an idea, or want your data exported or
        deleted? Write to us.
      </p>
      <div className="mt-8">
        {/* The form reads the logged-in user to fill in name and email. */}
        <Suspense fallback={<Skeleton className="h-96 rounded-2xl" />}>
          <ContactForm />
        </Suspense>
      </div>
    </div>
  );
}
