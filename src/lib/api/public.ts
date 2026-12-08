import "server-only";

import { cacheLife, cacheTag } from "next/cache";

import { createApi } from "@/lib/api/http";
import { latestTrips, listTrips } from "@/lib/api/endpoints/trips";
import { getTrip } from "@/lib/api/endpoints/trips";
import { listRides } from "@/lib/api/endpoints/rides";
import { getGeomap, getProfile, getUser, listUsers } from "@/lib/api/endpoints/users";
import {
  getAgeForTrips,
  getCountries,
  getCountryMap,
  getOverview,
  getTop10,
  getTripsCountByCountry,
  getUsersByGender,
  getWrittenStories,
} from "@/lib/api/endpoints/stats";
import { listTags } from "@/lib/api/endpoints/tags";
import type { RideFeedQuery, TripQuery } from "@/lib/types";

/** Cache tag of one trip; ids may be slugs ("...-from-a-to-b-123"). */
export const tripTag = (id: string | number) => `trip-${String(id).split("-").pop()}`;

// Public, anonymous data cached with `use cache`. A failed request returns null
// and is only cached for seconds, so an API hiccup is not kept for hours.
const api = createApi();

type Profile = "minutes" | "hours" | "days";

async function cached<T>(profile: Profile, load: () => Promise<T>): Promise<T | null> {
  try {
    const data = await load();
    if (profile === "minutes") cacheLife("minutes");
    else if (profile === "hours") cacheLife("hours");
    else cacheLife("days");
    return data;
  } catch (error) {
    if (error instanceof Error && error.name === "AbortError") throw error;
    console.error("API request failed", error);
    cacheLife("seconds");
    return null;
  }
}

export async function fetchOverview() {
  "use cache";
  cacheTag("statistics");
  return cached("hours", () => getOverview(api));
}

export async function fetchTop10() {
  "use cache";
  return cached("hours", () => getTop10(api));
}

export async function fetchAgeForTrips() {
  "use cache";
  return cached("hours", () => getAgeForTrips(api));
}

export async function fetchUsersByGender() {
  "use cache";
  return cached("hours", () => getUsersByGender(api));
}

export async function fetchCountryMap() {
  "use cache";
  return cached("hours", () => getCountryMap(api));
}

export async function fetchTripsCountByCountry() {
  "use cache";
  return cached("hours", () => getTripsCountByCountry(api));
}

export async function fetchWrittenStories() {
  "use cache";
  return cached("hours", () => getWrittenStories(api));
}

export async function fetchCountries() {
  "use cache";
  return cached("days", () => getCountries(api));
}

/** Most used ride tags. Number-only tags ("1", "2") are ride numbering, not topics. */
export async function fetchTags(limit = 30) {
  "use cache";
  return cached("hours", async () =>
    (await listTags(api, undefined, Math.min(limit + 10, 100))).filter((t) => !/^\d+$/.test(t.name)).slice(0, limit),
  );
}

export async function fetchLatestTrips(kind?: "photos" | "stories" | "videos") {
  "use cache";
  cacheTag("trips");
  return cached("minutes", () => latestTrips(api, kind));
}

export async function fetchRideFeed(query: RideFeedQuery) {
  "use cache";
  cacheTag("trips");
  return cached("minutes", () => listRides(api, query));
}

/** Not cached: a feed with a one-off seed (a new mix per visit) would only fill the cache. */
export async function fetchRideFeedUncached(query: RideFeedQuery) {
  try {
    return await listRides(api, query);
  } catch (error) {
    if (error instanceof Error && error.name === "AbortError") throw error;
    console.error("API request failed", error);
    return null;
  }
}

/**
 * Up to 3 stories from trips that departed on this calendar day in any year, one per trip,
 * in a mix that changes every day. `date` is YYYY-MM-DD.
 */
export async function fetchOnThisDay(date: string) {
  "use cache";
  cacheTag("trips");
  return cached("hours", async () => {
    const feed = await listRides(api, { story: true, day: date.slice(5), sort: "mix", seed: date, per: 12 });
    const onePerTrip = feed.rides.filter((ride, i, all) => all.findIndex((r) => r.trip.id === ride.trip.id) === i);
    return { rides: onePerTrip.slice(0, 3), total: feed.total_count };
  });
}

export async function fetchTrips(q: TripQuery, page: number) {
  "use cache";
  cacheTag("trips");
  return cached("minutes", () => listTrips(api, q, page));
}

/** A trip as an anonymous visitor sees it (no `already_liked`). */
export async function fetchPublicTrip(id: string) {
  "use cache";
  cacheTag(tripTag(id));
  return cached("minutes", () => getTrip(api, id));
}

/** Hitchhikers with at least one trip, newest first. */
export async function fetchUsers(page: number) {
  "use cache";
  cacheTag("users");
  return cached("minutes", () => listUsers(api, page));
}

export async function fetchPublicProfile(username: string) {
  "use cache";
  cacheTag(`user-${username.toLowerCase()}`);
  return cached("minutes", async () => {
    const [user, profile, geomap] = await Promise.all([
      getUser(api, username),
      getProfile(api, username),
      // The API answers 500 here for unknown users; the two calls above say "not found".
      getGeomap(api, username).catch((error: unknown) => {
        if (error instanceof Error && error.name === "AbortError") throw error;
        return null;
      }),
    ]);
    if ("error" in user || "error" in profile) return null;
    return { user, profile, geomap: geomap ?? { distances: {}, trip_count: {} } };
  });
}

const today = () => new Date().toISOString().slice(0, 10);

/**
 * One story for the given calendar day (YYYY-MM-DD). Pass the date from outside
 * `"use cache"` so each day is its own cache entry; the seed keeps the pick stable.
 */
export async function fetchStoryOfTheDay(date: string) {
  "use cache";
  cacheTag("trips");
  return cached("hours", async () => {
    const feed = await listRides(api, { story: true, sort: "longest", per: 50 });
    // Pick among the 50 longest stories so the feature is a real read.
    const seed = [...date].reduce((sum, char) => sum * 31 + char.charCodeAt(0), 7);
    return feed.rides.length ? feed.rides[Math.abs(seed) % feed.rides.length] : null;
  });
}

export async function fetchVideoSpotlight() {
  "use cache";
  return cached(
    "hours",
    async () => (await listRides(api, { video: true, sort: "random", seed: today(), per: 1 })).rides[0] ?? null,
  );
}
