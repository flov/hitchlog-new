import { describe, expect, it } from "vitest";

import { straightDistance } from "./distance";

describe("straightDistance", () => {
  it("measures Berlin to Hamburg as about 255 km", () => {
    const km = straightDistance({ lat: 52.52, lng: 13.405 }, { lat: 53.551, lng: 9.993 }) / 1000;
    expect(km).toBeGreaterThan(250);
    expect(km).toBeLessThan(260);
  });
  it("is zero for the same point", () => {
    expect(straightDistance({ lat: 1, lng: 2 }, { lat: 1, lng: 2 })).toBe(0);
  });
});
