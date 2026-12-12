import type { Api } from "@/lib/api/http";
import type { CurrentUser, Geomap, Paginated, Profile, User } from "@/lib/types";

export const getMe = (api: Api) => api.get<CurrentUser>("/users/me");

export const getUser = (api: Api, username: string) => api.get<User | { error: string }>(`/users/${username}`);

export const getProfile = (api: Api, username: string) =>
  api.get<Profile | { error: string }>(`/users/${username}/profile`);

export const getGeomap = (api: Api, username: string) => api.get<Geomap>(`/users/${username}/geomap`);

export const listUsers = (api: Api, page = 1) => api.get<Paginated<"users", User>>("/users", { page });

export type ProfileUpdate = Partial<{
  username: string;
  gender: string;
  about_you: string;
  languages: string;
  cs_user: string;
  be_welcome_user: string;
  trustroots: string;
  city: string;
  country: string;
  country_code: string;
  formatted_address: string;
  lat: number | null;
  lng: number | null;
}>;

export const updateUser = (api: Api, username: string, user: ProfileUpdate) =>
  api.patch<CurrentUser>(`/users/${username}`, { user });

/** Uploads (`user[avatar]`) or removes (`user[remove_avatar]=1`) the profile picture. */
export const updateAvatar = (api: Api, username: string, form: FormData) =>
  api.patch<CurrentUser>(`/users/${username}`, form);

/** Deletes the account with its trips, rides, comments and likes. */
export const deleteUser = (api: Api, username: string) => api.delete(`/users/${username}`);

export const sendMessage = (api: Api, username: string, message: string) =>
  api.post<{ message: string }>(`/users/${username}/send_message`, { message });

export type SignInResponse = {
  message: string;
  user: { id: number; email: string; username: string; md5_email: string; avatar_url: string };
};

function bearer(headers: Headers) {
  return headers.get("Authorization")?.replace(/^Bearer\s+/i, "") || null;
}

/** Returns the JWT from the `Authorization` response header. */
export async function signIn(api: Api, email: string, password: string) {
  const { data, headers } = await api.request<SignInResponse>("/users/sign_in", {
    method: "POST",
    body: { user: { email, password } },
  });
  return { user: data.user, token: bearer(headers) };
}

export type GoogleNeedsUsername = {
  needs_username: true;
  signup_token: string;
  suggested_username: string;
  email: string;
  name: string | null;
};

export async function signInWithGoogle(api: Api, credential: string) {
  const { data, headers } = await api.request<SignInResponse | GoogleNeedsUsername>("/users/auth/google", {
    method: "POST",
    body: { credential },
  });
  if ("needs_username" in data && data.needs_username) {
    return { needsUsername: true as const, draft: data };
  }
  return { needsUsername: false as const, token: bearer(headers), user: (data as SignInResponse).user };
}

export async function completeGoogleSignUp(
  api: Api,
  signupToken: string,
  user: { username: string; gender?: string; date_of_birth?: string },
) {
  const { data, headers } = await api.request<SignInResponse>("/users/auth/google/complete", {
    method: "POST",
    body: { signup_token: signupToken, user },
  });
  return { user: data.user, token: bearer(headers) };
}

export const signOut = (api: Api) => api.delete("/users/sign_out");

export type SignUpData = {
  email: string;
  username: string;
  password: string;
  password_confirmation: string;
  gender: string;
  date_of_birth: string;
};

export const signUp = (api: Api, user: SignUpData) => api.post<{ message: string }>("/users", { user });

export const confirmAccount = (api: Api, confirmation_token: string) =>
  api.post<{ message: string }>("/users/confirm", { confirmation_token });

export const resendConfirmation = (api: Api, email: string) => api.post("/users/confirmation", { user: { email } });

export const requestPasswordReset = (api: Api, email: string) =>
  api.post<{ message: string }>("/users/password", { user: { email } });

export const resetPassword = (
  api: Api,
  data: { reset_password_token: string; password: string; password_confirmation: string },
) => api.put<{ success: boolean }>("/users/password", { user: data });
