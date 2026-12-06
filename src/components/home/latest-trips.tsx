import { ArrowRight } from "lucide-react";
import Link from "next/link";

import { SectionHeading } from "@/components/common/section-heading";
import { TripTicket } from "@/components/trips/trip-ticket";
import { YoutubeEmbed } from "@/components/common/youtube-embed";
import { Button } from "@/components/ui/button";
import { fetchLatestTrips, fetchVideoSpotlight } from "@/lib/api/public";
import { placeName } from "@/lib/format";

export async function LatestTrips() {
  const latest = await fetchLatestTrips();
  if (!latest?.trips.length) return null;
  return (
    <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6">
      <SectionHeading
        kicker="Just logged"
        title="Latest trips"
        action={
          <Button variant="outline" asChild>
            <Link href="/trips">
              Explore all trips <ArrowRight />
            </Link>
          </Button>
        }
      />
      <div className="grid gap-6 md:grid-cols-3">
        {latest.trips.map((trip) => (
          <TripTicket key={trip.id} trip={trip} />
        ))}
      </div>
    </section>
  );
}

export async function VideoSpotlight() {
  const ride = await fetchVideoSpotlight();
  if (!ride?.youtube) return null;
  return (
    <section className="bg-road py-20 text-neutral-100">
      <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 sm:px-6 lg:grid-cols-[1fr_1.4fr]">
        <div>
          <p className="mb-2 text-xs font-semibold tracking-[0.18em] text-signal uppercase">On camera</p>
          <h2 className="text-4xl font-semibold">{ride.title || "A ride, filmed"}</h2>
          <p className="mt-4 text-neutral-400">
            {placeName(ride.trip.origin)} to {placeName(ride.trip.destination)}, filmed by {ride.trip.user.username}.
          </p>
          <Button asChild variant="secondary" className="mt-6">
            <Link href={`/trips/${ride.trip.to_param}#ride-${ride.id}`}>See the trip</Link>
          </Button>
        </div>
        <YoutubeEmbed id={ride.youtube} title={ride.title || "Hitchhiking video"} />
      </div>
    </section>
  );
}
