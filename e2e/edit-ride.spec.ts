import { expect, test } from "@playwright/test";

// Logs in and edits the first ride of a trip the account owns, then restores it.
// Needs a local test account: E2E_EMAIL, E2E_PASSWORD and E2E_TRIP (the trip's slug).
const { E2E_EMAIL, E2E_PASSWORD, E2E_TRIP } = process.env;

test.skip(!E2E_EMAIL || !E2E_PASSWORD || !E2E_TRIP, "set E2E_EMAIL, E2E_PASSWORD and E2E_TRIP to run");

test("edit a ride's title and see it on the trip page", async ({ page }) => {
  await page.goto(`/login?next=${encodeURIComponent(`/trips/${E2E_TRIP}/edit`)}`);
  await page.getByLabel("Email").fill(E2E_EMAIL!);
  await page.getByLabel("Password").fill(E2E_PASSWORD!);
  await page.getByRole("button", { name: /log in/i }).click();
  await expect(page).toHaveURL(new RegExp(`/trips/${E2E_TRIP}/edit$`));
  await page.waitForLoadState("networkidle");

  const card = page.locator('li[id^="edit-ride-"]').first();
  const header = card.locator("button[aria-expanded]").first();
  if ((await header.getAttribute("aria-expanded")) !== "true") await header.click();
  const title = card.getByLabel("Title");
  const original = await title.inputValue();
  const marker = `E2E ride ${Date.now()}`;

  try {
    await title.fill(marker);
    await card.getByRole("button", { name: "Save", exact: true }).click();
    await expect(page.getByText(/Ride 1 saved/)).toBeVisible();

    await page.goto(`/trips/${E2E_TRIP}`);
    await expect(page.getByRole("heading", { name: marker })).toBeVisible();
  } finally {
    await page.goto(`/trips/${E2E_TRIP}/edit`);
    await page.waitForLoadState("networkidle");
    const restoreCard = page.locator('li[id^="edit-ride-"]').first();
    const restoreHeader = restoreCard.locator("button[aria-expanded]").first();
    if ((await restoreHeader.getAttribute("aria-expanded")) !== "true") await restoreHeader.click();
    await restoreCard.getByLabel("Title").fill(original);
    await restoreCard.getByRole("button", { name: "Save", exact: true }).click();
    await expect(page.getByText(/Ride 1 saved/)).toBeVisible();
  }
});
