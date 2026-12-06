"use client";

import { ArrowRight, Eye, Pencil, X } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";

import { tripChanged } from "@/app/actions";
import { type AfterSave, RideEditor } from "@/components/trips/ride-editor";
import { hasRideDetails } from "@/components/trips/ride-stop";
import { RouteLine } from "@/components/trips/route-line";
import { DeleteTripButton } from "@/components/trips/trip-owner-actions";
import { TripRouteForm } from "@/components/trips/trip-route-form";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { travellingWithLabel } from "@/lib/domain";
import { formatDate, formatDistance, placeName, pluralize } from "@/lib/format";
import type { LatLng, Ride, Trip } from "@/lib/types";

/** Step 2 of logging a trip: the trip at a glance, its route and details on demand, and one card per ride. */
export function TripEditor({ initialTrip, home }: { initialTrip: Trip; home: LatLng | null }) {
  const router = useRouter();
  const [trip, setTrip] = useState(initialTrip);
  const [editingRoute, setEditingRoute] = useState(false);
  const [openId, setOpenId] = useState<number | null>(() => {
    const rides = initialTrip.rides;
    return (rides.find((r) => !hasRideDetails(r)) ?? (rides.length === 1 ? rides[0] : null))?.id ?? null;
  });
  const rides = trip.rides;
  const described = rides.filter(hasRideDetails).length;

  function rideSaved(saved: Ride, then: AfterSave) {
    const index = rides.findIndex((r) => r.id === saved.id);
    setTrip((t) => ({ ...t, rides: t.rides.map((r) => (r.id === saved.id ? saved : r)) }));
    tripChanged(trip.id, trip.user.username);
    toast.success(`Ride ${index + 1} saved.`);
    if (then !== "next") return;
    const next = rides[index + 1];
    if (!next) {
      router.push(`/trips/${trip.to_param}`);
      return;
    }
    setOpenId(next.id);
    requestAnimationFrame(() =>
      document.getElementById(`edit-ride-${next.id}`)?.scrollIntoView({ behavior: "smooth", block: "start" }),
    );
  }

  return (
    <>
      <section className="mt-6 rounded-2xl border bg-card p-5 sm:p-6" aria-label="Trip">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="min-w-0 flex-1">
            <p className="font-mono text-xs tracking-wider text-muted-foreground uppercase">
              {formatDate(trip.departure, "EEE d MMM yyyy")} · {formatDistance(trip.distance)} ·{" "}
              {pluralize(rides.length, "ride")} · {travellingWithLabel(trip.travelling_with)}
            </p>
            <RouteLine
              from={placeName(trip.origin)}
              to={placeName(trip.destination)}
              fromCode={trip.origin.country_code}
              toCode={trip.destination.country_code}
              className="mt-2"
            />
          </div>
          <div className="flex flex-wrap gap-2">
            <Button
              variant={editingRoute ? "secondary" : "outline"}
              size="sm"
              onClick={() => setEditingRoute((v) => !v)}
              aria-expanded={editingRoute}
            >
              {editingRoute ? <X /> : <Pencil />} {editingRoute ? "Close route editor" : "Edit route & details"}
            </Button>
            <Button asChild variant="outline" size="sm">
              <Link href={`/trips/${trip.to_param}`}>
                <Eye /> View trip
              </Link>
            </Button>
            <DeleteTripButton tripId={trip.id} ownerUsername={trip.user.username} />
          </div>
        </div>
        <div className="mt-5 flex items-center gap-3 text-sm text-muted-foreground">
          <Progress value={rides.length ? (described / rides.length) * 100 : 0} className="h-2 max-w-60" />
          <span>
            {described} of {pluralize(rides.length, "ride")} described
          </span>
        </div>
      </section>

      {editingRoute && (
        <section className="mt-6" aria-label="Route and details">
          <TripRouteForm
            trip={trip}
            home={home}
            onSaved={(saved) => {
              setTrip(saved);
              setEditingRoute(false);
              router.refresh();
            }}
          />
        </section>
      )}

      <h2 className="mt-12 text-3xl font-semibold">The rides</h2>
      <p className="mt-2 max-w-2xl text-muted-foreground">
        Fill in what you remember, all fields are optional. A few lines of story help the next hitchhiker most. You can
        come back to this page any time.
      </p>

      <ol className="relative mt-8">
        <span className="road-vertical absolute top-4 bottom-8 left-[14px] w-3 rounded-full" aria-hidden />
        {rides.map((ride, index) => (
          <RideEditor
            key={ride.id}
            ride={ride}
            position={index + 1}
            total={rides.length}
            open={openId === ride.id}
            onToggle={() => setOpenId((id) => (id === ride.id ? null : ride.id))}
            onSaved={rideSaved}
          />
        ))}
      </ol>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-dashed p-5 sm:p-6">
        <p className="text-muted-foreground">Unsaved rides keep their changes until you leave this page.</p>
        <Button asChild size="lg">
          <Link href={`/trips/${trip.to_param}`}>
            Done, view trip <ArrowRight />
          </Link>
        </Button>
      </div>
    </>
  );
}
