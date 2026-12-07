import { describe, expect, it } from "vitest";

import { storyParams, storyQueryFromParams } from "./story-query";

describe("storyQueryFromParams", () => {
  it("keeps valid filters", () => {
    expect(
      storyQueryFromParams({ tag: "japan", experience: "very good", vehicle: "truck", country: "de", photo: "true" }),
    ).toEqual({
      story: true,
      tag: "japan",
      experience: "very good",
      vehicle: "truck",
      gender: undefined,
      country: "DE",
      photo: true,
      day: undefined,
      sort: "mix",
      seed: undefined,
    });
  });

  it("drops unknown values", () => {
    const query = storyQueryFromParams({
      experience: "amazing",
      vehicle: "horse",
      country: "6600",
      sort: "hot",
      day: "12-6",
    });
    expect(query.experience).toBeUndefined();
    expect(query.vehicle).toBeUndefined();
    expect(query.country).toBeUndefined();
    expect(query.day).toBeUndefined();
    expect(query.sort).toBe("mix");
  });

  it("keeps the mix seed from the URL and leaves it open otherwise", () => {
    expect(storyQueryFromParams({}).seed).toBeUndefined();
    expect(storyQueryFromParams({ seed: "abc" }).seed).toBe("abc");
    expect(storyQueryFromParams({ sort: "likes", seed: "abc" }).seed).toBeUndefined();
  });

  it("round-trips through URL params", () => {
    const mixed = storyQueryFromParams({ tag: "single woman", seed: "x1", day: "12-06" });
    expect(storyParams(mixed).toString()).toBe("tag=single+woman&day=12-06&seed=x1");
    expect(storyQueryFromParams(Object.fromEntries(storyParams(mixed)))).toEqual(mixed);

    const newest = storyQueryFromParams({ sort: "newest" });
    expect(storyParams(newest).toString()).toBe("sort=newest");
    expect(storyQueryFromParams(Object.fromEntries(storyParams(newest)))).toEqual(newest);
  });
});
