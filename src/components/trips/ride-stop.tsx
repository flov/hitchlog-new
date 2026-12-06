import { Clock, Hand, Hourglass } from "lucide-react";
import Link from "next/link";

import { ExperienceBadge } from "@/components/common/experience-badge";
import { StoryText } from "@/components/common/markdown";
import { MetaPill } from "@/components/common/meta-pill";
import { PolaroidPhoto } from "@/components/common/polaroid-photo";
import { YoutubeEmbed } from "@/components/common/youtube-embed";
import { LikeButton } from "@/components/trips/like-button";
import { driverGenderOf, vehicleOf } from "@/lib/domain";
import { formatHours, formatMinutes } from "@/lib/format";
import type { Ride } from "@/lib/types";
import { parseYoutubeId } from "@/lib/youtube";

export const hasRideDetails = (ride: Ride) =>
  !!(ride.title || ride.story || ride.photo || ride.youtube || ride.vehicle || ride.gender || ride.waiting_time);

/** One ride on the trip timeline: the wait at the roadside, then the ride itself. */
export function RideStop({ ride, total, place }: { ride: Ride; total: number; place: string }) {
  const vehicle = vehicleOf(ride.vehicle);
  const gender = driverGenderOf(ride.gender);
  const youtubeId = parseYoutubeId(ride.youtube);
  const detailed = hasRideDetails(ride);
  const title = ride.title || `Ride ${ride.number}`;

  return (
    <li id={`ride-${ride.id}`} className="relative scroll-mt-24 pb-10 pl-14 sm:pl-16">
      <span
        className="absolute top-0 left-0 grid size-10 place-items-center rounded-full border-[3px] border-road bg-signal font-mono text-sm font-bold text-signal-foreground shadow-sm"
        aria-hidden
      >
        {ride.number}
      </span>

      {!!ride.waiting_time && (
        <p className="mb-2 flex h-10 items-center gap-1.5 text-sm text-muted-foreground">
          <Hand className="size-4" aria-hidden />
          Thumb out for <strong className="font-semibold text-foreground">{formatMinutes(ride.waiting_time)}</strong>
        </p>
      )}

      {detailed ? (
        <article className="rounded-2xl border bg-card p-5 shadow-xs sm:p-7">
          <p className="text-[11px] font-semibold tracking-[0.16em] text-muted-foreground uppercase">
            Ride {ride.number} of {total}
          </p>
          <h3 className="mt-1 text-2xl leading-tight font-semibold sm:text-3xl">{title}</h3>

          <div className="mt-3 flex flex-wrap gap-1.5">
            <ExperienceBadge value={ride.experience} />
            {vehicle && <MetaPill icon={vehicle.icon}>{vehicle.label}</MetaPill>}
            {gender && <MetaPill icon={gender.icon}>{gender.label}</MetaPill>}
            {!!ride.waiting_time && <MetaPill icon={Clock}>waited {formatMinutes(ride.waiting_time)}</MetaPill>}
            {!!ride.duration && <MetaPill icon={Hourglass}>{formatHours(ride.duration)} ride</MetaPill>}
          </div>

          {ride.photo && (
            <PolaroidPhoto
              featured
              photo={ride.photo}
              caption={ride.photo_caption}
              alt={ride.photo_caption || `${title}, hitchhiking from ${place}`}
              tilt={ride.number % 2 ? -1 : 1}
              className="mx-auto mt-6"
            />
          )}

          {ride.story && (
            <StoryText
              text={ride.story}
              dropCap={ride.story.length > 280}
              className="mt-6 max-w-prose font-serif text-lg text-foreground/90"
            />
          )}

          {youtubeId && (
            <div className="mt-6">
              <YoutubeEmbed id={youtubeId} title={title} />
            </div>
          )}

          <footer className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t pt-3">
            <div className="flex flex-wrap gap-1">
              {ride.tags.map((tag) => (
                <Link
                  key={tag}
                  href={`/stories?tag=${encodeURIComponent(tag)}`}
                  className="rounded-md bg-secondary px-2 py-0.5 text-xs text-secondary-foreground transition-colors hover:bg-signal hover:text-signal-foreground"
                >
                  #{tag}
                </Link>
              ))}
            </div>
            <LikeButton rideId={ride.id} likes={ride.likes} alreadyLiked={ride.already_liked} />
          </footer>
        </article>
      ) : (
        <div className="flex min-h-10 items-center rounded-xl border border-dashed px-4 py-2 text-sm text-muted-foreground">
          Ride {ride.number}: no notes for this one.
          <ExperienceBadge value={ride.experience} className="ml-auto" />
        </div>
      )}
    </li>
  );
}
