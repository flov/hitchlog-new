import Cookies from "js-cookie";

import { AUTH_COOKIE, AUTH_TOKEN_MINUTES } from "@/lib/config";

export const SESSION_EXPIRED_EVENT = "auth:session-expired";

export function getAuthToken() {
  return Cookies.get(AUTH_COOKIE);
}

export function setAuthToken(token: string) {
  const expires = new Date(Date.now() + AUTH_TOKEN_MINUTES * 60 * 1000);
  Cookies.set(AUTH_COOKIE, token, {
    expires,
    sameSite: "lax",
    secure: window.location.protocol === "https:",
  });
}

export function clearAuthToken() {
  Cookies.remove(AUTH_COOKIE);
}
