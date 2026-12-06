import { Clock } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

import { ExperienceBadge } from "@/components/common/experience-badge";
import { Flag } from "@/components/common/flag";
import { MetaPill } from "@/components/common/meta-pill";
import { UserAvatar } from "@/components/common/user-avatar";
import { vehicleOf } from "@/lib/domain";
import { excerpt, formatDate, formatMinutes, photoUrl, placeName } from "@/lib/format";
import type { FeedRide } from "@/lib/types";
import { cn } from "@/lib/utils";

/** A story in the feed: excerpt, optional photo, route and author. */
export function StoryCard({ ride, className }: { ride: FeedRide; className?: string }) {
  const { trip } = ride;
  const vehicle = vehicleOf(ride.vehicle);
  const image = photoUrl(ride.photo?.small.url);
  const href = `/trips/${trip.to_param}#ride-${ride.id}`;
  const from = placeName(trip.origin);
  const to = placeName(trip.destination);

  return (
    <article
      className={cn(
        "group relative flex break-inside-avoid flex-col overflow-hidden rounded-2xl border bg-card transition-shadow hover:shadow-lg",
        className,
      )}
    >
      {image && (
        <div className="relative aspect-[4/3] overflow-hidden bg-muted">
          <Image
            src={image}
            alt={ride.photo_caption || `Hitchhiking from ${from} to ${to}`}
            fill
            sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
            className="object-cover transition-transform duration-500 group-hover:scale-105"
          />
        </div>
      )}
      <div className="flex flex-1 flex-col gap-3 p-5">
        <div className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
          <Flag code={trip.origin.country_code} />
          <span className="truncate">{from}</span>
          <span aria-hidden>→</span>
          <Flag code={trip.destination.country_code} />
          <span className="truncate">{to}</span>
        </div>
        <h3 className="text-xl leading-snug font-semibold">
          <Link href={href} className="after:absolute after:inset-0">
            {ride.title || `Ride ${ride.number} from ${from}`}
          </Link>
        </h3>
        <p className="text-sm leading-relaxed text-muted-foreground">{excerpt(ride.story)}</p>
        <div className="mt-auto flex flex-wrap items-center gap-1.5 pt-1">
          <ExperienceBadge value={ride.experience} />
          {vehicle && <MetaPill icon={vehicle.icon}>{vehicle.label}</MetaPill>}
          {!!ride.waiting_time && <MetaPill icon={Clock}>waited {formatMinutes(ride.waiting_time)}</MetaPill>}
        </div>
        {ride.tags.length > 0 && (
          <div className="relative z-10 flex flex-wrap gap-1">
            {ride.tags.slice(0, 4).map((tag) => (
              <Link
                key={tag}
                href={`/stories?tag=${encodeURIComponent(tag)}`}
                className="rounded-md bg-secondary px-1.5 py-0.5 text-xs text-secondary-foreground hover:bg-signal"
              >
                #{tag}
              </Link>
            ))}
          </div>
        )}
        <div className="flex items-center gap-2 border-t pt-3 text-xs text-muted-foreground">
          <UserAvatar md5={trip.user.md5_email} username={trip.user.username} size={48} className="size-6" />
          <span className="font-medium text-foreground">{trip.user.username}</span>
          <span>·</span>
          <time dateTime={trip.departure}>{formatDate(trip.departure, "MMM yyyy")}</time>
        </div>
      </div>
    </article>
  );
}
