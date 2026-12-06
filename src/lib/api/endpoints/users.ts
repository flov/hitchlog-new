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

export const sendMessage = (api: Api, username: string, message: string) =>
  api.post<{ message: string }>(`/users/${username}/send_message`, { message });

export type SignInResponse = {
  message: string;
  user: { id: number; email: string; username: string; md5_email: string };
};

/** Returns the JWT from the `Authorization` response header. */
export async function signIn(api: Api, email: string, password: string) {
  const { data, headers } = await api.request<SignInResponse>("/users/sign_in", {
    method: "POST",
    body: { user: { email, password } },
  });
  const token = headers.get("Authorization")?.replace(/^Bearer\s+/i, "") ?? null;
  return { user: data.user, token };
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
