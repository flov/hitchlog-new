import type { Api } from "@/lib/api/http";
import type { Ride, RideFeed, RideFeedQuery } from "@/lib/types";

export const listRides = (api: Api, query: RideFeedQuery = {}) => api.get<RideFeed>("/rides", query);

/**
 * PATCH /rides/:id takes top-level (not `ride[...]`) multipart fields.
 * `photo` is only sent when a new file was chosen.
 */
export const updateRide = (api: Api, id: number, form: FormData) => api.patch<Ride>(`/rides/${id}`, form);

export const likeRide = (api: Api, id: number) => api.put<Ride>(`/rides/${id}/like`, {});
