// Shapes returned by hitchlog-api (Jbuilder views in app/views/**).

export type Experience = "very good" | "good" | "neutral" | "bad" | "very bad";
export type Vehicle = "car" | "bus" | "truck" | "motorcycle" | "plane" | "boat";
export type DriverGender = "male" | "female" | "mixed";
export type UserGender = "male" | "female" | "non-binary";

export type LatLng = { lat: number; lng: number };

export type Photo = {
  url: string;
  small: { url: string };
  thumb: { url: string };
};

export type TripLocation = {
  country_code: string | null;
  country: string | null;
  city: string | null;
  lat: number;
  lng: number;
  place_id: string | null;
  name: string | null;
  sanitized_address: string;
};

export type CountryDistance = {
  country: string;
  country_code: string;
  /** metres */
  distance: number;
};

/** A Google DirectionsRequest plus the encoded overview polyline. */
export type TripRoute = {
  origin: LatLng | string | null;
  destination: LatLng | string | null;
  travelMode?: string;
  waypoints?: { location: LatLng | string; stopover?: boolean }[];
  overview_polyline?: string;
};

export type Comment = {
  body: string;
  created_at: string;
  author: { name: string | null; username: string; avatar_url: string };
};

export type Ride = {
  id: number;
  title: string | null;
  story: string | null;
  /** minutes */
  waiting_time: number | null;
  /** hours */
  duration: number | null;
  number: number;
  experience: Experience;
  vehicle: Vehicle | null;
  youtube: string | null;
  gender: DriverGender | null;
  tags: string[];
  likes: number;
  already_liked: boolean;
  photo_caption?: string | null;
  photo?: Photo | null;
};

export type TripUser = {
  username: string;
  gender: UserGender | null;
  md5_email: string;
  avatar_url: string;
};

export type Trip = {
  id: number;
  to_param: string;
  created_at: string;
  /** metres */
  distance: number | null;
  departure: string;
  arrival: string;
  travelling_with: number;
  /** seconds */
  google_duration: number | null;
  route: TripRoute | null;
  total_distance: number | null;
  user_id: number;
  age_at_trip: number | null;
  average_speed: string | 0;
  /** "lat,lng" */
  center: string;
  likes_count: number;
  country_distances: CountryDistance[];
  user: TripUser;
  origin: TripLocation;
  destination: TripLocation;
  rides: Ride[];
  comments: Comment[];
};

/** Per-visitor like state of a trip's rides, by ride id. */
export type RideLikes = Record<number, { likes: number; liked: boolean }>;

export type Paginated<K extends string, T> = { total_pages: number } & Record<K, T[]>;

/** A ride in the story feed (GET /rides), with a compact trip summary. */
export type FeedRide = Omit<Ride, "photo_caption"> & {
  photo_caption: string | null;
  trip: {
    id: number;
    to_param: string;
    departure: string;
    arrival: string;
    distance: number | null;
    travelling_with: number;
    rides_count: number;
    country_codes: string[];
    origin: FeedPlace;
    destination: FeedPlace;
    user: TripUser;
  };
};

export type FeedPlace = {
  name: string | null;
  city: string | null;
  country_code: string | null;
  sanitized_address: string;
};

export type RideFeed = {
  total_count: number;
  total_pages: number;
  current_page: number;
  per_page: number;
  rides: FeedRide[];
};

export type UserLocation = {
  lat: number | null;
  lng: number | null;
  formatted_address: string | null;
  city: string | null;
  country: string | null;
  country_code: string | null;
};

export type User = {
  id: number;
  md5_email: string;
  avatar_url: string;
  username: string;
  gender: UserGender | null;
  about_you: string | null;
  languages: string | null;
  hitchhiked_kms: number;
  number_of_trips: number;
  number_of_rides: number;
  number_of_stories: number;
  created_at: string;
  age: number | null;
  cs_user: string | null;
  be_welcome_user: string | null;
  trustroots: string | null;
  location: UserLocation;
};

export type CurrentUser = User & { email: string; has_uploaded_avatar: boolean };

export type ExperienceKey = "very_good" | "good" | "neutral" | "bad" | "very_bad";

export type Profile = {
  id: number;
  md5_email: string;
  avatar_url: string;
  age: number | null;
  username: string;
  gender: UserGender | null;
  about_you: string | null;
  languages: string | null;
  location: UserLocation;
  created_at: string;
  hitchhiked_kms: number;
  number_of_rides: number;
  number_of_trips: number;
  number_of_stories: number;
  number_of_comments: number;
  cs_user: string | null;
  trustroots: string | null;
  be_welcome_user: string | null;
  average_speed: string | null;
  average_waiting_time: number | null;
  /** country code → metres */
  hitchhiked_countries: Record<string, number>;
  travelling_with: { alone: number; in_pairs: number; with_three: number; with_four: number };
  experiences: Partial<Record<ExperienceKey, number>>;
  vehicles: Partial<Record<Vehicle, number>>;
  /** [age, trips] */
  age_of_trips: [number, number][];
  driver_genders: Record<DriverGender, number>;
  average_trip_duration_hours: number | null;
};

export type Geomap = {
  /** country code → km */
  distances: Record<string, number>;
  trip_count: Record<string, number>;
};

export type Tag = { name: string; count: number };

export type StatisticsOverview = {
  totals: {
    trips: number;
    rides: number;
    km: number;
    stories: number;
    photos: number;
    videos: number;
    hitchhikers: number;
    countries: number;
  };
  driver_genders: Record<DriverGender, number>;
  vehicles: Record<Vehicle, number>;
  experiences: Record<ExperienceKey, number>;
  travelling_with: {
    alone: number;
    in_pairs: number;
    with_three: number;
    with_four: number;
    with_five_or_more: number;
  };
  waiting_time: {
    rides: number;
    average_minutes: number | null;
    median_minutes: number | null;
    buckets: { min: number; max: number; rides: number }[];
  };
  trip_duration: { trips: number; average_hours: number | null; median_hours: number | null };
  speed: { trips: number; average_kmh: number | null; median_kmh: number | null };
  generated_at: string;
};

export type TopHitchhiker = { username: string; total_distance: number; gender: UserGender | null };
export type AgeForTrips = { age: string; trips_count: number };
export type LabelValue = { label: string; value: number };

export type CountryMap = Record<string, Record<string, number> | null>;
export type TripsCountByCountry = {
  trips_count: Record<string, number>;
  stories: Record<string, number>;
  photos: Record<string, number>;
};
export type WrittenStories = { username: string; stories: number }[];

/** A place picked in the trip form (sent as trip[origin] / trip[destination]). */
export type Place = {
  lat: number;
  lng: number;
  name: string;
  city: string;
  country: string;
  country_code: string;
  formatted_address: string;
  place_id: string;
};

/** Ransack predicates accepted by GET /trips?q= (see Trip/Ride ransackable_*). */
export type TripQuery = {
  user_id_eq?: number;
  from_country_code_eq?: string;
  from_lat_gt?: number;
  from_lat_lt?: number;
  from_lng_gt?: number;
  from_lng_lt?: number;
  rides_experience_eq?: Experience;
  rides_photo_present?: boolean;
  rides_story_present?: boolean;
  rides_youtube_present?: boolean;
  rides_tags_name_eq?: string;
  sort_by_likes?: boolean;
};

export type RideFeedQuery = {
  story?: boolean;
  photo?: boolean;
  video?: boolean;
  tag?: string;
  experience?: Experience;
  vehicle?: Vehicle;
  gender?: DriverGender;
  country?: string;
  user?: string;
  /** Trips that departed on this day of any year, as MM-DD. */
  day?: string;
  /** `mix`: random, but long stories and photos come up more often. Stable for one `seed`. */
  sort?: "newest" | "likes" | "longest" | "random" | "mix";
  seed?: string;
  page?: number;
  per?: number;
};
