import { expect, test } from "@playwright/test";

// Every public page renders its heading without a horizontal scrollbar.
const PAGES = [
  { path: "/", heading: "Every ride is a story." },
  { path: "/stories", heading: "Stories from the road" },
  { path: "/trips", heading: "Explore trips" },
  { path: "/hitchhikers", heading: "Hitchhikers" },
  { path: "/statistics", heading: "Hitchhiking in numbers" },
  { path: "/contact", heading: "Say hello" },
  { path: "/login", heading: "Welcome back" },
];

for (const { path, heading } of PAGES) {
  test(`${path} renders`, async ({ page }) => {
    await page.goto(path);
    await expect(page.getByRole("heading", { level: 1, name: heading })).toBeVisible();
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    expect(overflow).toBeLessThanOrEqual(0);
  });
}

test("unknown pages show the 404 page", async ({ page }) => {
  const response = await page.goto("/no-such-page");
  expect(response?.status()).toBe(404);
  await expect(page.getByRole("heading", { level: 1, name: "Wrong exit" })).toBeVisible();
});
