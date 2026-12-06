import { describe, expect, it } from "vitest";

import { buildQuery, parseApiError } from "./http";

describe("parseApiError", () => {
  it("reads {error}", () => {
    expect(parseApiError(401, { error: "Invalid Email or password." }).messages).toEqual([
      "Invalid Email or password.",
    ]);
  });

  it("reads a bare array", () => {
    expect(parseApiError(422, ["You already liked this Ride"]).message).toBe("You already liked this Ride");
  });

  it("reads model validation errors", () => {
    const error = parseApiError(422, { username: ["has already been taken"], from_lat: ["can't be blank"] });
    expect(error.fieldErrors.username).toEqual(["has already been taken"]);
    expect(error.messages).toEqual(["Username has already been taken", "From lat can't be blank"]);
  });

  it("falls back to a status message", () => {
    expect(parseApiError(429, "<html>").message).toMatch(/Too many requests/);
  });
});

describe("buildQuery", () => {
  it("sends objects as JSON and skips empty values", () => {
    expect(buildQuery({ q: { rides_story_present: true }, page: 2, tag: "", story: false })).toBe(
      "?q=%7B%22rides_story_present%22%3Atrue%7D&page=2",
    );
  });
});
