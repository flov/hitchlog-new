import { describe, expect, it } from "vitest";

import { safeNext } from "./safe-next";

describe("safeNext", () => {
  it("keeps paths on this site", () => {
    expect(safeNext("/trips/new")).toBe("/trips/new");
    expect(safeNext("/trips?q=1#x")).toBe("/trips?q=1#x");
  });

  it("falls back for other sites and empty values", () => {
    expect(safeNext("https://evil.example")).toBe("/");
    expect(safeNext("//evil.example")).toBe("/");
    expect(safeNext("/\\evil.example")).toBe("/");
    expect(safeNext("")).toBe("/");
    expect(safeNext(null, "/me")).toBe("/me");
  });
});
