import { differenceInMinutes, format, parseISO } from "date-fns";

import { PHOTO_HOST } from "@/lib/config";
import type { FeedPlace, TripLocation } from "@/lib/types";

const numberFormat = new Intl.NumberFormat("en");

export const formatNumber = (value: number | null | undefined) => numberFormat.format(value ?? 0);

/** metres → "1,234 km" (or "850 m" below 1 km). */
export function formatDistance(metres: number | null | undefined) {
  if (!metres) return "–";
  if (metres < 1000) return `${Math.round(metres)} m`;
  return `${formatNumber(Math.round(metres / 1000))} km`;
}

/** minutes → "45 min", "2 h 15 min", "3 days 2 h". */
export function formatMinutes(minutes: number | null | undefined) {
  if (minutes === null || minutes === undefined || Number.isNaN(minutes)) return "–";
  const total = Math.round(minutes);
  if (total < 60) return `${total} min`;
  const days = Math.floor(total / 1440);
  const hours = Math.floor((total % 1440) / 60);
  const mins = total % 60;
  if (days > 0) return `${days} ${days === 1 ? "day" : "days"}${hours ? ` ${hours} h` : ""}`;
  return `${hours} h${mins ? ` ${mins} min` : ""}`;
}

export const formatHours = (hours: number | null | undefined) =>
  hours === null || hours === undefined ? "–" : formatMinutes(hours * 60);

export function tripMinutes(departure: string, arrival: string) {
  const minutes = differenceInMinutes(parseISO(arrival), parseISO(departure));
  return minutes > 0 ? minutes : null;
}

/**
 * Trip times are wall-clock times: the form sends them without an offset and
 * the API (time zone UTC) stores them as UTC. Format in UTC so 07:45 stays 07:45
 * wherever the page is rendered.
 */
export function formatDate(iso: string | null | undefined, pattern = "d MMM yyyy") {
  if (!iso) return "";
  const d = parseISO(iso);
  // A local date with the UTC wall-clock parts (no clock read, unlike TZDate).
  const wallClock = new Date(
    d.getUTCFullYear(),
    d.getUTCMonth(),
    d.getUTCDate(),
    d.getUTCHours(),
    d.getUTCMinutes(),
    d.getUTCSeconds(),
  );
  return format(wallClock, pattern);
}

/** "2019-06-09T07:45:00.000Z" → "2019-06-09T07:45" for datetime form fields. */
export const toWallClock = (iso: string | null | undefined) => (iso ? iso.slice(0, 16) : "");

export const placeName = (place: Pick<TripLocation | FeedPlace, "sanitized_address" | "city" | "name">) =>
  place.sanitized_address || place.city || place.name || "Somewhere";

export function gravatarUrl(md5: string | null | undefined, size = 96) {
  return `https://www.gravatar.com/avatar/${md5 ?? ""}?s=${size}&d=identicon`;
}

/** Relative photo URLs come from a local API without S3; prefix them when configured. */
export function photoUrl(url: string | null | undefined) {
  if (!url) return null;
  if (/^https?:\/\//.test(url)) return url;
  return PHOTO_HOST ? `${PHOTO_HOST}${url}` : null;
}

export const pluralize = (count: number, singular: string, plural = `${singular}s`) =>
  `${formatNumber(count)} ${count === 1 ? singular : plural}`;

export function excerpt(text: string | null | undefined, length = 220) {
  if (!text) return "";
  const clean = text.replace(/\s+/g, " ").trim();
  if (clean.length <= length) return clean;
  return `${clean.slice(0, clean.lastIndexOf(" ", length))}…`;
}
