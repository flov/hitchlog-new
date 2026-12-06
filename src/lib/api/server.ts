import "server-only";

import { cookies } from "next/headers";
import { cache } from "react";

import { ApiError, createApi } from "@/lib/api/http";
import { getTrip } from "@/lib/api/endpoints/trips";
import { getMe } from "@/lib/api/endpoints/users";
import { AUTH_COOKIE } from "@/lib/config";
import type { CurrentUser, RideLikes } from "@/lib/types";

export async function getToken(): Promise<string | null> {
  return (await cookies()).get(AUTH_COOKIE)?.value ?? null;
}

/** An API client that sends the visitor's JWT. Reads cookies, so call it behind <Suspense>. */
export async function getServerApi() {
  return createApi(await getToken());
}

/**
 * Like counts and "liked by me" for the rides of a trip, or null for anonymous
 * visitors. The public trip page is cached; this is the per-visitor part.
 */
export async function getRideLikes(tripId: string): Promise<RideLikes | null> {
  const token = await getToken();
  if (!token) return null;
  try {
    const trip = await getTrip(createApi(token), tripId);
    return Object.fromEntries(trip.rides.map((ride) => [ride.id, { likes: ride.likes, liked: ride.already_liked }]));
  } catch {
    return null;
  }
}

/** The logged-in user, or null when there is no valid token. Deduplicated per request. */
export const getCurrentUser = cache(async (): Promise<CurrentUser | null> => {
  const token = await getToken();
  if (!token) return null;
  try {
    return await getMe(createApi(token));
  } catch (error) {
    if (error instanceof ApiError && error.status !== 401) {
      console.error("Could not load the current user", error);
    }
    return null;
  }
});
