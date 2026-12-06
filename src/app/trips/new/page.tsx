import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";

import { TripRouteForm } from "@/components/trips/trip-route-form";
import { WizardSteps } from "@/components/trips/wizard-steps";
import { Skeleton } from "@/components/ui/skeleton";
import { getCurrentUser } from "@/lib/api/server";

export const metadata: Metadata = { title: "Log a trip" };

export default function NewTripPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <WizardSteps current={1} />
      <h1 className="mt-6 text-4xl font-semibold sm:text-5xl">Where did the road take you?</h1>
      <p className="mt-3 max-w-2xl text-lg text-muted-foreground">
        Start with the big picture: from where to where, when, and how many rides it took. The stories come next.
      </p>
      <div className="mt-8">
        <Suspense fallback={<FormSkeleton />}>
          <NewTripForm />
        </Suspense>
      </div>
    </div>
  );
}

async function NewTripForm() {
  const user = await getCurrentUser();
  if (!user) redirect("/login?next=/trips/new");
  const { lat, lng } = user.location ?? {};
  const home = typeof lat === "number" && typeof lng === "number" ? { lat, lng } : null;
  return <TripRouteForm home={home} />;
}

function FormSkeleton() {
  return (
    <div className="grid gap-8 lg:grid-cols-12">
      <div className="space-y-6 lg:col-span-5">
        <Skeleton className="h-52" />
        <Skeleton className="h-44" />
        <Skeleton className="h-32" />
      </div>
      <Skeleton className="h-[60vh] lg:col-span-7" />
    </div>
  );
}
