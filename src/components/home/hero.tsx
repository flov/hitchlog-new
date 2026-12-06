import { ArrowRight, BookOpen } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

import { Button } from "@/components/ui/button";
import { fetchLatestTrips, fetchOverview } from "@/lib/api/public";
import { formatNumber, photoUrl } from "@/lib/format";

const TILTS = [-6, 4, -2, 7, -4, 3];

export async function Hero() {
  const [overview, photoTrips] = await Promise.all([fetchOverview(), fetchLatestTrips("photos")]);
  const photos = (photoTrips?.trips ?? [])
    .flatMap((trip) =>
      trip.rides.filter((ride) => ride.photo).map((ride) => ({ ride, trip, src: photoUrl(ride.photo?.small.url) })),
    )
    .filter((p) => p.src)
    .slice(0, 5);
  const totals = overview?.totals;

  return (
    <section className="paper relative overflow-hidden border-b">
      <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 py-16 sm:px-6 lg:grid-cols-[1.1fr_1fr] lg:py-24">
        <div>
          <p className="mb-4 inline-flex items-center gap-2 rounded-full bg-signal px-3 py-1 text-xs font-bold tracking-widest text-signal-foreground uppercase">
            Hitchhiking logbook since 2008
          </p>
          <h1 className="text-5xl leading-[1.02] font-semibold sm:text-7xl">
            Every ride is <em className="font-medium text-terracotta">a story.</em>
          </h1>
          <p className="mt-6 max-w-xl text-lg text-muted-foreground">
            Thumbs out on the roadside, a stranger stops, and you never know where the day ends. Hitchhikers log their
            trips here: how long they waited, who picked them up, and what happened on the way.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Button size="lg" asChild className="h-12 px-6 text-base">
              <Link href="/stories">
                <BookOpen /> Read the stories
              </Link>
            </Button>
            <Button size="lg" variant="outline" asChild className="h-12 bg-card px-6 text-base">
              <Link href="/trips/new">
                Log your trip <ArrowRight />
              </Link>
            </Button>
          </div>
          {totals && (
            <dl className="mt-12 grid max-w-xl grid-cols-2 gap-x-8 gap-y-5 sm:grid-cols-4">
              {[
                [formatNumber(totals.km), "km hitchhiked"],
                [formatNumber(totals.trips), "trips"],
                [formatNumber(totals.stories), "stories"],
                [formatNumber(totals.countries), "countries"],
              ].map(([value, label]) => (
                <div key={label} className="border-l-2 border-signal pl-3">
                  <dt className="text-xs text-muted-foreground">{label}</dt>
                  <dd className="font-mono text-2xl font-semibold tabular-nums">{value}</dd>
                </div>
              ))}
            </dl>
          )}
        </div>

        <div className="relative hidden h-[30rem] lg:block" aria-hidden={photos.length === 0}>
          {photos.length > 0 ? (
            photos.map(({ ride, trip, src }, index) => (
              <Link
                key={ride.id}
                href={`/trips/${trip.to_param}#ride-${ride.id}`}
                className="polaroid absolute w-56 transition-all duration-300 hover:z-20 hover:scale-105 hover:rotate-0"
                style={{
                  rotate: `${TILTS[index % TILTS.length]}deg`,
                  top: `${[2, 30, 4, 46, 22][index] ?? 10}%`,
                  left: `${[4, 34, 58, 12, 62][index] ?? 30}%`,
                  zIndex: index,
                }}
              >
                <span className="relative block aspect-square overflow-hidden bg-neutral-200">
                  <Image
                    src={src!}
                    alt={ride.photo_caption || ride.title || "On the road"}
                    fill
                    sizes="224px"
                    className="object-cover"
                  />
                </span>
                <span className="absolute right-3 bottom-2.5 left-3 truncate font-heading text-sm text-neutral-700 italic">
                  {trip.origin.sanitized_address} → {trip.destination.sanitized_address}
                </span>
              </Link>
            ))
          ) : (
            <div className="absolute inset-10 grid rotate-3 place-items-center rounded-3xl bg-road">
              <div className="asphalt h-4 w-full" />
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
