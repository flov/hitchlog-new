import { ArrowLeft, Clock, Footprints, Gauge, Hand, Heart, Route } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import { Flag } from "@/components/common/flag";
import { ScrollToHash } from "@/components/common/scroll-to-hash";
import { StatStub } from "@/components/common/stat-stub";
import { UserAvatar } from "@/components/common/user-avatar";
import { RouteMap } from "@/components/maps/route-map";
import { CountryBars } from "@/components/trips/country-bars";
import { RideLikesProvider } from "@/components/trips/like-button";
import { RideStop } from "@/components/trips/ride-stop";
import { RouteLine } from "@/components/trips/route-line";
import { TripComments } from "@/components/trips/trip-comments";
import { TripOwnerActions } from "@/components/trips/trip-owner-actions";
import { Skeleton } from "@/components/ui/skeleton";
import { fetchPublicTrip } from "@/lib/api/public";
import { getRideLikes } from "@/lib/api/server";
import { travellingWithLabel } from "@/lib/domain";
import {
  excerpt,
  formatDate,
  formatDistance,
  formatMinutes,
  photoUrl,
  placeName,
  pluralize,
  tripMinutes,
} from "@/lib/format";
import type { Trip } from "@/lib/types";

export async function generateMetadata({ params }: PageProps<"/trips/[id]">): Promise<Metadata> {
  const { id } = await params;
  const trip = await fetchPublicTrip(id);
  if (!trip) return { title: "Trip not found" };
  const title = `${placeName(trip.origin)} → ${placeName(trip.destination)}`;
  const story = trip.rides.find((r) => r.story)?.story;
  const photo = photoUrl(trip.rides.find((r) => r.photo)?.photo?.url);
  const description =
    excerpt(story, 160) ||
    `Hitchhiking ${formatDistance(trip.distance)} in ${pluralize(trip.rides.length, "ride")}, logged by ${trip.user.username}.`;
  return {
    title,
    description,
    openGraph: { title, description, type: "article", images: photo ? [photo] : undefined },
  };
}

export default function TripPage({ params }: PageProps<"/trips/[id]">) {
  return (
    <Suspense fallback={<TripSkeleton />}>
      {params.then(({ id }) => (
        <TripView id={id} />
      ))}
    </Suspense>
  );
}

async function TripView({ id }: { id: string }) {
  const trip = await fetchPublicTrip(id);
  if (!trip) notFound();
  // Not awaited: like buttons stream in the visitor's own state.
  const likes = getRideLikes(id);
  const rides = [...trip.rides].sort((a, b) => a.number - b.number);
  const from = placeName(trip.origin);
  const to = placeName(trip.destination);

  return (
    <RideLikesProvider likes={likes}>
      <TripHeader trip={trip} from={from} to={to} />

      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 sm:px-6 lg:grid-cols-12 lg:gap-12">
        <aside className="lg:sticky lg:top-20 lg:col-span-5 lg:self-start">
          <RouteMap
            origin={{ lat: trip.origin.lat, lng: trip.origin.lng }}
            destination={{ lat: trip.destination.lat, lng: trip.destination.lng }}
            route={trip.route}
            className="h-80 sm:h-[26rem]"
          />
          {trip.country_distances.length > 0 && (
            <div className="mt-6 rounded-2xl border bg-card p-5">
              <h2 className="mb-4 text-lg font-semibold">Countries on the way</h2>
              <CountryBars countries={trip.country_distances} />
            </div>
          )}
        </aside>

        <section aria-labelledby="rides-heading" className="lg:col-span-7">
          <h2 id="rides-heading" className="sr-only">
            The rides
          </h2>
          <ol className="relative">
            <span className="road-vertical absolute top-2 bottom-2 left-[14px] w-3 rounded-full" aria-hidden />
            <Endpoint kind="start" place={from} code={trip.origin.country_code} time={trip.departure} />
            {rides.map((ride) => (
              <RideStop key={ride.id} ride={ride} total={rides.length} place={from} />
            ))}
            <Endpoint kind="end" place={to} code={trip.destination.country_code} time={trip.arrival} />
          </ol>
          <ScrollToHash />
        </section>
      </div>

      <div className="border-t bg-secondary/30 px-4 py-14 sm:px-6">
        <TripComments tripId={trip.id} comments={trip.comments} />
      </div>
    </RideLikesProvider>
  );
}

function TripHeader({ trip, from, to }: { trip: Trip; from: string; to: string }) {
  const minutes = tripMinutes(trip.departure, trip.arrival);
  const waited = trip.rides.reduce((sum, r) => sum + (r.waiting_time ?? 0), 0);
  const waitedRides = trip.rides.filter((r) => r.waiting_time).length;
  const likes = trip.rides.reduce((sum, r) => sum + r.likes, 0);
  const googleMinutes = trip.google_duration ? trip.google_duration / 60 : null;

  return (
    <header className="paper border-b">
      <div className="mx-auto max-w-7xl px-4 pt-8 pb-10 sm:px-6">
        <Link
          href="/trips"
          className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="size-4" /> All trips
        </Link>

        <div className="mt-6 flex flex-wrap items-start justify-between gap-4">
          <p className="text-xs font-semibold tracking-[0.18em] text-terracotta uppercase">
            Hitchhiking trip · <time dateTime={trip.departure}>{formatDate(trip.departure, "EEEE, d MMMM yyyy")}</time>
          </p>
          <Suspense fallback={null}>
            <TripOwnerActions
              tripId={trip.id}
              slug={trip.to_param}
              ownerId={trip.user_id}
              ownerUsername={trip.user.username}
            />
          </Suspense>
        </div>

        <h1 className="mt-3">
          <RouteLine
            from={from}
            to={to}
            fromCode={trip.origin.country_code}
            toCode={trip.destination.country_code}
            size="lg"
          />
        </h1>

        <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-muted-foreground">
          <Link href={`/hitchhikers/${trip.user.username}`} className="group inline-flex items-center gap-2">
            <UserAvatar md5={trip.user.md5_email} username={trip.user.username} size={64} className="size-8" />
            <span>
              by <span className="font-semibold text-foreground group-hover:underline">{trip.user.username}</span>
              {trip.age_at_trip ? `, aged ${trip.age_at_trip}` : ""}
            </span>
          </Link>
          <span>{travellingWithLabel(trip.travelling_with)}</span>
          {likes > 0 && (
            <span className="inline-flex items-center gap-1">
              <Heart className="size-4" aria-hidden /> {pluralize(likes, "like")}
            </span>
          )}
        </div>

        <div className="mt-8 grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-5">
          <StatStub label="Distance" icon={Route} value={formatDistance(trip.distance)} />
          <StatStub
            label="On the road"
            icon={Clock}
            value={formatMinutes(minutes)}
            hint={
              googleMinutes
                ? `${formatMinutes(googleMinutes)} by car non-stop`
                : `${formatDate(trip.departure, "HH:mm")} → ${formatDate(trip.arrival, "HH:mm")}`
            }
          />
          <StatStub label="Avg. speed" icon={Gauge} value={trip.average_speed || "–"} hint="door to door" />
          <StatStub
            label="Rides"
            icon={Footprints}
            value={trip.rides.length}
            hint={trip.rides.length === 1 ? "one lift all the way" : "lifts on the way"}
          />
          <StatStub
            label="Waiting"
            icon={Hand}
            value={waitedRides ? formatMinutes(waited) : "–"}
            hint={waitedRides ? `at the roadside, ${formatMinutes(waited / waitedRides)} per ride` : "not logged"}
            className="col-span-2 md:col-span-1"
          />
        </div>
      </div>
    </header>
  );
}

function Endpoint({
  kind,
  place,
  code,
  time,
}: {
  kind: "start" | "end";
  place: string;
  code: string | null;
  time: string;
}) {
  return (
    <li className={kind === "start" ? "relative pb-8 pl-14 sm:pl-16" : "relative pl-14 sm:pl-16"}>
      <span
        className="absolute top-0 left-0 grid size-10 place-items-center rounded-lg border-[3px] border-road bg-card text-[10px] font-bold tracking-wider uppercase"
        aria-hidden
      >
        {kind === "start" ? "A" : "B"}
      </span>
      <p className="flex min-h-10 flex-wrap items-center gap-x-2 font-heading text-xl font-semibold">
        <Flag code={code} />
        {place}
        <span className="font-sans text-sm font-normal text-muted-foreground">
          {kind === "start" ? "set off" : "arrived"} {formatDate(time, "HH:mm")}
        </span>
      </p>
    </li>
  );
}

function TripSkeleton() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <Skeleton className="h-4 w-24" />
      <Skeleton className="mt-8 h-12 w-2/3" />
      <Skeleton className="mt-4 h-6 w-64" />
      <div className="mt-8 grid grid-cols-2 gap-3 lg:grid-cols-5">
        {Array.from({ length: 5 }, (_, i) => (
          <Skeleton key={i} className="h-24" />
        ))}
      </div>
      <div className="mt-12 grid gap-10 lg:grid-cols-12">
        <Skeleton className="h-96 lg:col-span-5" />
        <div className="space-y-6 lg:col-span-7">
          <Skeleton className="h-48" />
          <Skeleton className="h-48" />
        </div>
      </div>
    </div>
  );
}
