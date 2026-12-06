import type { Api } from "@/lib/api/http";
import type { CountryDistance, Paginated, Place, Trip, TripQuery, TripRoute } from "@/lib/types";

/** Trip and post ids accept slugs; the API reads the number after the last "-". */
export const listTrips = (api: Api, q: TripQuery = {}, page = 1) =>
  api.get<Paginated<"trips", Trip>>("/trips", { q: Object.keys(q).length ? q : undefined, page });

export const latestTrips = (api: Api, kind?: "photos" | "stories" | "videos") =>
  api.get<{ trips: Trip[] }>("/trips/latest", kind ? { [kind]: "true" } : {});

export const getTrip = (api: Api, id: string | number) => api.get<Trip>(`/trips/${id}`);

export type TripPayload = {
  origin: Place;
  destination: Place;
  from_name: string;
  to_name: string;
  departure: string;
  arrival: string;
  travelling_with: number;
  number_of_rides?: number;
  distance: number;
  google_duration: number;
  country_distances: Omit<CountryDistance, never>[];
  route: TripRoute;
};

export const createTrip = (api: Api, trip: TripPayload) => api.post<Trip>("/trips", { trip });

export const updateTrip = (api: Api, id: number, trip: Partial<TripPayload>) => api.put<Trip>(`/trips/${id}`, { trip });

export const deleteTrip = (api: Api, id: number) => api.delete(`/trips/${id}`);

export const commentOnTrip = (api: Api, id: number, body: string) =>
  api.post<Trip["comments"][number]>(`/trips/${id}/create_comment`, { comment: { body } });
