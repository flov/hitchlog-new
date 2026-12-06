import { CalendarDays, Clock, Footprints, Route } from "lucide-react";
import Link from "next/link";

import { Flag } from "@/components/common/flag";
import { UserAvatar } from "@/components/common/user-avatar";
import { formatDate, formatDistance, formatMinutes, placeName, pluralize, tripMinutes } from "@/lib/format";
import type { Trip } from "@/lib/types";
import { cn } from "@/lib/utils";

/** A trip as a route ticket: from → to, countries, distance, duration, rides. */
export function TripTicket({
  trip,
  className,
  highlighted,
  onHover,
}: {
  trip: Trip;
  className?: string;
  highlighted?: boolean;
  onHover?: (id: number | null) => void;
}) {
  const from = placeName(trip.origin);
  const to = placeName(trip.destination);
  const minutes = tripMinutes(trip.departure, trip.arrival);
  const stories = trip.rides.filter((r) => r.story).length;
  const photos = trip.rides.filter((r) => r.photo).length;
  const countries = [...new Set(trip.country_distances.map((c) => c.country_code).filter(Boolean))];

  return (
    <article
      onMouseEnter={onHover ? () => onHover(trip.id) : undefined}
      onMouseLeave={onHover ? () => onHover(null) : undefined}
      className={cn(
        "group relative overflow-hidden rounded-2xl border bg-card transition-all hover:-translate-y-0.5 hover:shadow-lg",
        highlighted && "ring-2 ring-signal",
        className,
      )}
    >
      <div className="flex items-stretch">
        <div className="flex-1 p-5">
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <CalendarDays className="size-3.5" aria-hidden />
            <time dateTime={trip.departure}>{formatDate(trip.departure)}</time>
          </div>
          <h3 className="mt-2 font-heading text-xl leading-tight font-semibold">
            <Link href={`/trips/${trip.to_param}`} className="after:absolute after:inset-0">
              <span className="flex items-start gap-2">
                <Flag code={trip.origin.country_code} className="mt-1.5" />
                <span className="line-clamp-2">{from}</span>
              </span>
              <span className="my-1.5 block h-[3px] w-16 road-line" aria-hidden />
              <span className="flex items-start gap-2">
                <Flag code={trip.destination.country_code} className="mt-1.5" />
                <span className="line-clamp-2">{to}</span>
              </span>
            </Link>
          </h3>
          <div className="mt-4 flex flex-wrap gap-x-4 gap-y-1 text-sm text-muted-foreground">
            <span className="inline-flex items-center gap-1">
              <Route className="size-4" aria-hidden /> {formatDistance(trip.distance)}
            </span>
            {minutes && (
              <span className="inline-flex items-center gap-1">
                <Clock className="size-4" aria-hidden /> {formatMinutes(minutes)}
              </span>
            )}
            <span className="inline-flex items-center gap-1">
              <Footprints className="size-4" aria-hidden /> {pluralize(trip.rides.length, "ride")}
            </span>
          </div>
          {(stories > 0 || photos > 0) && (
            <p className="mt-2 text-xs font-medium text-terracotta">
              {[stories && pluralize(stories, "story", "stories"), photos && pluralize(photos, "photo")]
                .filter(Boolean)
                .join(" · ")}
            </p>
          )}
        </div>
        <div className="flex w-20 flex-col items-center justify-between border-l border-dashed bg-secondary/50 py-4">
          <UserAvatar md5={trip.user.md5_email} username={trip.user.username} size={64} className="size-9" />
          <div className="flex flex-col items-center gap-1">
            {countries.slice(0, 4).map((code) => (
              <Flag key={code} code={code} />
            ))}
          </div>
        </div>
      </div>
    </article>
  );
}
