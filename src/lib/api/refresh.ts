import { API_URL } from "@/lib/config";
import { setAuthToken } from "@/lib/auth-token";

let inflight: Promise<string | null> | null = null;

/** Exchanges the httpOnly refresh cookie for a new access token. One refresh at a time. */
export function refreshAccessToken(): Promise<string | null> {
  if (!inflight) {
    inflight = refreshOnce().finally(() => {
      inflight = null;
    });
  }
  return inflight;
}

async function refreshOnce(): Promise<string | null> {
  let response: Response;
  try {
    response = await fetch(`${API_URL}/users/token/refresh`, {
      method: "POST",
      headers: { Accept: "application/json" },
      credentials: "include",
    });
  } catch {
    return null;
  }
  if (!response.ok) return null;
  const token = response.headers.get("Authorization")?.replace(/^Bearer\s+/i, "") || null;
  if (!token) return null;
  setAuthToken(token);
  return token;
}
