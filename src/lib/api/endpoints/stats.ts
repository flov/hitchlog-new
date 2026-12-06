import type { Api } from "@/lib/api/http";
import type {
  AgeForTrips,
  CountryMap,
  LabelValue,
  StatisticsOverview,
  TopHitchhiker,
  TripsCountByCountry,
  WrittenStories,
} from "@/lib/types";

export const getOverview = (api: Api) => api.get<StatisticsOverview>("/statistics/overview");
export const getTop10 = (api: Api) => api.get<TopHitchhiker[]>("/statistics/top_10");
export const getAgeForTrips = (api: Api) => api.get<AgeForTrips[]>("/statistics/age_for_trips");
export const getUsersByGender = (api: Api) => api.get<LabelValue[]>("/statistics/users_by_gender");
export const getCountryMap = (api: Api) => api.get<CountryMap>("/data/country_map");
export const getTripsCountByCountry = (api: Api) => api.get<TripsCountByCountry>("/data/trips_count");
export const getWrittenStories = (api: Api) => api.get<WrittenStories>("/data/written_stories");
export const getCountries = (api: Api) => api.get<string[]>("/data/countries");
