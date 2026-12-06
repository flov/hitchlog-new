import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { Suspense } from "react";

import { TripEditor } from "@/components/trips/trip-editor";
import { WizardSteps } from "@/components/trips/wizard-steps";
import { Skeleton } from "@/components/ui/skeleton";
import { getTrip } from "@/lib/api/endpoints/trips";
import { ApiError } from "@/lib/api/http";
import { getCurrentUser, getServerApi } from "@/lib/api/server";
import type { Trip } from "@/lib/types";

export const metadata: Metadata = { title: "Edit trip", robots: { index: false } };

export default function EditTripPage({ params }: PageProps<"/trips/[id]/edit">) {
  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <WizardSteps current={2} />
      <h1 className="mt-6 text-4xl font-semibold sm:text-5xl">Now, the rides</h1>
      <p className="mt-3 max-w-2xl text-lg text-muted-foreground">
        Who stopped, how long you waited, what happened on the way. This is the part other hitchhikers read.
      </p>
      <Suspense fallback={<EditorSkeleton />}>
        {params.then(({ id }) => (
          <EditTrip id={id} />
        ))}
      </Suspense>
    </div>
  );
}

/** Only the owner edits; everyone else is sent to the login or to the trip. */
async function EditTrip({ id }: { id: string }) {
  const user = await getCurrentUser();
  if (!user) redirect(`/login?next=${encodeURIComponent(`/trips/${id}/edit`)}`);

  let trip: Trip;
  try {
    // Uncached and with the token: the editor must start from the latest saved state.
    trip = await getTrip(await getServerApi(), id);
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) notFound();
    throw error;
  }
  if (trip.user_id !== user.id) redirect(`/trips/${trip.to_param}`);

  const { lat, lng } = user.location ?? {};
  const home = typeof lat === "number" && typeof lng === "number" ? { lat, lng } : null;
  return <TripEditor initialTrip={trip} home={home} />;
}

function EditorSkeleton() {
  return (
    <div className="mt-6 space-y-6">
      <Skeleton className="h-36 rounded-2xl" />
      <Skeleton className="mt-12 h-9 w-48" />
      {[0, 1, 2].map((i) => (
        <Skeleton key={i} className="ml-14 h-20 rounded-2xl sm:ml-16" />
      ))}
    </div>
  );
}
