import { describe, expect, it } from "vitest";

import { compact, niceTicks, percent } from "./chart";

describe("niceTicks", () => {
  it("covers the maximum with round steps", () => {
    expect(niceTicks(2236)).toEqual([0, 1000, 2000, 3000]);
    expect(niceTicks(100)).toEqual([0, 25, 50, 75, 100]);
    expect(niceTicks(7)).toEqual([0, 2, 4, 6, 8]);
    expect(niceTicks(0.9)).toEqual([0, 0.25, 0.5, 0.75, 1]);
  });

  it("handles empty data", () => {
    expect(niceTicks(0)).toEqual([0]);
    expect(niceTicks(Number.NaN)).toEqual([0]);
  });
});

describe("percent", () => {
  it("rounds to whole percent and survives a zero total", () => {
    expect(percent(1, 3)).toBe(33);
    expect(percent(5, 0)).toBe(0);
  });
});

describe("compact", () => {
  it("abbreviates large numbers", () => {
    expect(compact(950)).toBe("950");
    expect(compact(12_900)).toBe("12.9K");
    expect(compact(4_195_059)).toBe("4.2M");
  });
});
