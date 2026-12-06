import { expect, test } from "@playwright/test";

test("explore trips, open one and read its timeline", async ({ page }) => {
  await page.goto("/trips");
  const firstTrip = page.locator('ul li[id^="trip-"] a').first();
  await expect(firstTrip).toBeVisible();
  await firstTrip.click();
  await expect(page).toHaveURL(/\/trips\/[\w-]+-\d+$/);
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  await expect(page.getByText(/^Ride 1 of \d+$/i).first()).toBeVisible();
});

test("filter stories by tag through the URL and load more", async ({ page }) => {
  await page.goto("/stories?tag=truck");
  const cards = page.locator("article");
  await expect(cards.first()).toBeVisible();
  const before = await cards.count();
  const more = page.getByRole("button", { name: /load more/i });
  if (await more.isVisible()) {
    await more.click();
    await expect.poll(() => cards.count()).toBeGreaterThan(before);
  }
});

test("a hitchhiker profile shows statistics, trips and paging", async ({ page }) => {
  await page.goto("/hitchhikers");
  await page.locator("#all ul a").first().click();
  await expect(page).toHaveURL(/\/hitchhikers\/[^/]+$/);
  await expect(page.getByText("Distance", { exact: true })).toBeVisible();
  await expect(page.getByRole("heading", { name: /^Trips/ })).toBeVisible();
});

test("statistics map layers switch through the URL", async ({ page }) => {
  await page.goto("/statistics");
  await page.getByRole("link", { name: "Trucks" }).click();
  await expect(page).toHaveURL(/map=trucks/);
  await expect(page.getByText(/Share of rides in a truck/)).toBeVisible();
});

test("protected pages send visitors to the login, keeping where they wanted to go", async ({ page }) => {
  await page.goto("/trips/new");
  await expect(page).toHaveURL(/\/login\?next=(%2F|\/)trips(%2F|\/)new/);
  await page.getByLabel("Email").fill("nobody@example.invalid");
  await page.getByLabel("Password").fill("wrong-password");
  await page.getByRole("button", { name: /log in/i }).click();
  await expect(page.getByRole("alert")).toBeVisible();
});
