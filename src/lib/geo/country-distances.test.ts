import { describe, expect, it } from "vitest";

import croatiaSerbia from "./__fixtures__/croatia_serbia.json";
import istanbulZagreb from "./__fixtures__/istanbul_zagreb.json";
import { countryDistancesFromDirections } from "./country-distances";

const leg = (start: string, end: string, steps: [string, number][]) => ({
  routes: [
    {
      legs: [
        {
          start_address: start,
          end_address: end,
          steps: steps.map(([instructions, value]) => ({ instructions, distance: { value } })),
        },
      ],
    },
  ],
});

describe("countryDistancesFromDirections", () => {
  it("keeps the whole distance in one country when no border is crossed", () => {
    expect(countryDistancesFromDirections(croatiaSerbia)).toEqual([
      { country: "Serbia", country_code: "RS", distance: 648602 },
    ]);
  });

  it("uses the last part of the start address as the first country", () => {
    const [first] = countryDistancesFromDirections(istanbulZagreb);
    expect(first.country).toBe("Turkey");
    expect(first.country_code).toBe("TR");
    expect(first.distance).toBe(1342350);
  });

  it("splits at 'Entering' instructions, including the wrapping div", () => {
    const result = leg("Berlin, Germany", "Warsaw, Poland", [
      ["Head east", 1000],
      ['Continue on A12<div style="font-size:0.9em">Entering Poland</div>', 500],
      ["Turn right", 2000],
    ]);
    expect(countryDistancesFromDirections(result)).toEqual([
      { country: "Germany", country_code: "DE", distance: 1500 },
      { country: "Poland", country_code: "PL", distance: 2000 },
    ]);
  });

  it("merges a country that is entered twice", () => {
    const result = leg("Salzburg, Austria", "Innsbruck, Austria", [
      ["Drive", 1000],
      ["Road <div>Entering Germany</div>", 100],
      ["Drive", 3000],
      ["Road <div>Entering Austria</div>", 200],
      ["Drive", 4000],
    ]);
    expect(countryDistancesFromDirections(result)).toEqual([
      { country: "Austria", country_code: "AT", distance: 5100 },
      { country: "Germany", country_code: "DE", distance: 3200 },
    ]);
  });

  it("maps Google's short names to ISO codes", () => {
    const result = leg("Seattle, WA, USA", "Vancouver, BC, Canada", [
      ["Drive", 10],
      ["<div>Entering Canada</div>", 5],
    ]);
    expect(countryDistancesFromDirections(result).map((c) => c.country_code)).toEqual(["US"]);
  });
});
