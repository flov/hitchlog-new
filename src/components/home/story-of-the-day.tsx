import { ArrowRight, Clock } from "lucide-react";
import Link from "next/link";
import { connection } from "next/server";

import { ExperienceBadge } from "@/components/common/experience-badge";
import { MetaPill } from "@/components/common/meta-pill";
import { PolaroidPhoto } from "@/components/common/polaroid-photo";
import { UserAvatar } from "@/components/common/user-avatar";
import { RouteLine } from "@/components/trips/route-line";
import { Button } from "@/components/ui/button";
import { fetchStoryOfTheDay } from "@/lib/api/public";
import { driverGenderOf, vehicleOf } from "@/lib/domain";
import { excerpt, formatDate, formatMinutes, placeName } from "@/lib/format";

export async function StoryOfTheDay() {
  await connection();
  const ride = await fetchStoryOfTheDay(new Date().toISOString().slice(0, 10));
  if (!ride) return null;
  const { trip } = ride;
  const vehicle = vehicleOf(ride.vehicle);
  const driver = driverGenderOf(ride.gender);

  return (
    <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6">
      <div className="grid gap-10 lg:grid-cols-[1fr_20rem]">
        <article>
          <p className="mb-3 text-xs font-semibold tracking-[0.18em] text-terracotta uppercase">Story of the day</p>
          <RouteLine
            from={placeName(trip.origin)}
            to={placeName(trip.destination)}
            fromCode={trip.origin.country_code}
            toCode={trip.destination.country_code}
            size="sm"
            className="mb-4 max-w-md text-muted-foreground"
          />
          <h2 className="text-4xl leading-tight font-semibold sm:text-5xl">
            {ride.title || `Ride ${ride.number}: ${placeName(trip.origin)} to ${placeName(trip.destination)}`}
          </h2>
          <div className="mt-5 flex items-center gap-3 text-sm text-muted-foreground">
            <UserAvatar md5={trip.user.md5_email} username={trip.user.username} size={64} className="size-8" />
            <span>
              by{" "}
              <Link href={`/hitchhikers/${trip.user.username}`} className="font-medium text-foreground hover:underline">
                {trip.user.username}
              </Link>{" "}
              · {formatDate(trip.departure, "MMMM yyyy")}
            </span>
          </div>
          <p className="drop-cap mt-8 font-heading text-xl leading-relaxed sm:text-2xl">{excerpt(ride.story, 900)}</p>
          <Button variant="link" asChild className="mt-4 px-0 text-base">
            <Link href={`/trips/${trip.to_param}#ride-${ride.id}`}>
              Read the whole trip <ArrowRight />
            </Link>
          </Button>
        </article>
        <aside className="space-y-6 lg:pt-16">
          {ride.photo && (
            <PolaroidPhoto photo={ride.photo} caption={ride.photo_caption} alt={ride.title ?? "Ride photo"} tilt={3} />
          )}
          <div className="flex flex-wrap gap-2">
            <ExperienceBadge value={ride.experience} />
            {vehicle && <MetaPill icon={vehicle.icon}>{vehicle.label}</MetaPill>}
            {driver && <MetaPill>{driver.label}</MetaPill>}
            {!!ride.waiting_time && <MetaPill icon={Clock}>waited {formatMinutes(ride.waiting_time)}</MetaPill>}
          </div>
          {ride.tags.length > 0 && (
            <div className="flex flex-wrap gap-1.5">
              {ride.tags.map((tag) => (
                <Link
                  key={tag}
                  href={`/stories?tag=${encodeURIComponent(tag)}`}
                  className="rounded-md bg-secondary px-2 py-0.5 text-sm hover:bg-signal"
                >
                  #{tag}
                </Link>
              ))}
            </div>
          )}
        </aside>
      </div>
    </section>
  );
}
