import { describe, expect, it } from "vitest";

import { tripFiltersFromParams, tripParams, tripQuery } from "./trip-query";

describe("tripFiltersFromParams", () => {
  it("parses valid filters", () => {
    expect(
      tripFiltersFromParams({
        country: "de",
        story: "true",
        tag: "japan",
        sort: "likes",
        page: "3",
        area: "45,5,55,15",
      }),
    ).toEqual({
      country: "DE",
      experience: undefined,
      story: true,
      photo: undefined,
      video: undefined,
      tag: "japan",
      sort: "likes",
      area: [45, 5, 55, 15],
      page: 3,
    });
  });

  it("drops invalid values", () => {
    const filters = tripFiltersFromParams({ country: "Germany", experience: "great", page: "-2", area: "55,5,45,15" });
    expect(filters.country).toBeUndefined();
    expect(filters.experience).toBeUndefined();
    expect(filters.page).toBe(1);
    expect(filters.area).toBeUndefined();
    expect(tripFiltersFromParams({ area: "1,2,3" }).area).toBeUndefined();
    expect(tripFiltersFromParams({ page: "abc" }).page).toBe(1);
  });
});

describe("tripQuery", () => {
  it("builds the Ransack hash", () => {
    expect(
      tripQuery({ page: 1, country: "FR", photo: true, video: true, experience: "bad", area: [40, -5, 50, 10] }),
    ).toEqual({
      from_country_code_eq: "FR",
      rides_photo_present: true,
      rides_youtube_present: true,
      rides_experience_eq: "bad",
      from_lat_gt: 40,
      from_lat_lt: 50,
      from_lng_gt: -5,
      from_lng_lt: 10,
    });
    expect(tripQuery({ page: 1 })).toEqual({});
  });
});

describe("tripParams", () => {
  it("writes filters back to the URL", () => {
    expect(tripParams({ story: true, area: [45.12345, 5, 55, 15] }, 2).toString()).toBe(
      "story=true&area=45.123%2C5.000%2C55.000%2C15.000&page=2",
    );
  });
});
