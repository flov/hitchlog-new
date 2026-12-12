"use server";

import { updateTag } from "next/cache";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

import { tripTag } from "@/lib/api/public";
import { getToken } from "@/lib/api/server";
import { AUTH_COOKIE } from "@/lib/config";

const USERNAME = /^[\w.-]{1,100}$/;

function expireTrip(tripId: number, username?: string) {
  updateTag(tripTag(tripId));
  updateTag("trips");
  if (username && USERNAME.test(username)) updateTag(`user-${username.toLowerCase()}`);
}

/**
 * The browser changes trips directly through the Rails API. It then calls this
 * action so cached pages show the change on the next render (read-your-own-writes).
 */
export async function tripChanged(tripId: number, username?: string) {
  if (!(await getToken()) || !Number.isInteger(tripId)) return;
  expireTrip(tripId, username);
}

/** After the browser deleted a trip: expire it and go to the owner's profile. */
export async function tripDeleted(tripId: number, username: string) {
  if (!(await getToken()) || !Number.isInteger(tripId) || !USERNAME.test(username)) return;
  expireTrip(tripId, username);
  redirect(`/hitchhikers/${encodeURIComponent(username)}`);
}

/** After the browser updated a profile: expire the old and new profile pages and the directory. */
export async function profileChanged(oldUsername: string, newUsername: string) {
  if (!(await getToken())) return;
  for (const username of [oldUsername, newUsername]) {
    if (USERNAME.test(username)) updateTag(`user-${username.toLowerCase()}`);
  }
  updateTag("users");
}

/** After the browser changed the profile picture: it shows on the profile, the user lists and every trip. */
export async function avatarChanged(username: string) {
  if (!(await getToken()) || !USERNAME.test(username)) return;
  for (const tag of [`user-${username.toLowerCase()}`, "users", "trips"]) updateTag(tag);
}

/** After the browser deleted the account: drop the session, expire the lists that showed the user, go home. */
export async function accountDeleted(username: string) {
  if (!(await getToken()) || !USERNAME.test(username)) return;
  (await cookies()).delete(AUTH_COOKIE);
  for (const tag of [`user-${username.toLowerCase()}`, "users", "trips", "statistics"]) updateTag(tag);
  redirect("/");
}
