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
      sort: "newest",
      seed: undefined,
    });
  });

  it("drops unknown values", () => {
    const query = storyQueryFromParams({ experience: "amazing", vehicle: "horse", country: "6600", sort: "hot" });
    expect(query.experience).toBeUndefined();
    expect(query.vehicle).toBeUndefined();
    expect(query.country).toBeUndefined();
    expect(query.sort).toBe("newest");
  });

  it("gives random order a stable seed", () => {
    expect(storyQueryFromParams({ sort: "random" }).seed).toBe("hitchlog");
    expect(storyQueryFromParams({ sort: "random", seed: "abc" }).seed).toBe("abc");
    expect(storyQueryFromParams({ sort: "likes", seed: "abc" }).seed).toBeUndefined();
  });

  it("round-trips through URL params", () => {
    const query = storyQueryFromParams({ tag: "single woman", sort: "random", seed: "x1" });
    expect(storyParams(query).toString()).toBe("tag=single+woman&sort=random&seed=x1");
    expect(storyQueryFromParams(Object.fromEntries(storyParams(query)))).toEqual(query);
  });
});
