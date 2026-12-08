export const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3001";
export const GOOGLE_MAPS_KEY = process.env.NEXT_PUBLIC_GOOGLE_MAPS_KEY ?? "";
export const GOOGLE_MAP_ID = process.env.NEXT_PUBLIC_GOOGLE_MAP_ID || "DEMO_MAP_ID";
/** Prefix for relative photo URLs (local API without S3 credentials). */
export const PHOTO_HOST = process.env.NEXT_PUBLIC_PHOTO_HOST ?? "";

/** Name of the cookie that holds the API's JWT (same as the old frontend). */
export const AUTH_COOKIE = "authToken";
/** devise-jwt expiration_time is 15 minutes. The refresh cookie keeps the session. */
export const AUTH_TOKEN_MINUTES = 15;

/** Google Identity Services client ID. Empty hides the Google button. */
export const GOOGLE_CLIENT_ID = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID ?? "";
