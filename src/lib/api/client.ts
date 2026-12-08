import { createApi } from "@/lib/api/http";
import { clearAuthToken, getAuthToken, setAuthToken } from "@/lib/auth-token";

export { clearAuthToken, setAuthToken };

/** An API client for the browser that sends the JWT from the auth cookie. */
export function clientApi() {
  return createApi(getAuthToken(), { refreshOnUnauthorized: true });
}
