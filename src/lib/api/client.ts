import Cookies from "js-cookie";

import { createApi } from "@/lib/api/http";
import { AUTH_COOKIE, AUTH_TOKEN_HOURS } from "@/lib/config";

/** An API client for the browser that sends the JWT from the auth cookie. */
export function clientApi() {
  return createApi(Cookies.get(AUTH_COOKIE));
}

export function setAuthToken(token: string) {
  Cookies.set(AUTH_COOKIE, token, {
    expires: AUTH_TOKEN_HOURS / 24,
    sameSite: "lax",
    secure: window.location.protocol === "https:",
  });
}

export function clearAuthToken() {
  Cookies.remove(AUTH_COOKIE);
}
