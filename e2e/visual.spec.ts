import { expect, test } from "@playwright/test";

/**
 * Screenshot baselines of the main views on phone and desktop. A change that alters the look fails here;
 * if the change is intended, update the baselines with `npm run test:e2e:update` and show the new images
 * to the owner. Baselines are made in the Playwright Docker image, the same one CI uses.
 */
const views = [
  { name: "home", path: "/" },
  { name: "tournament", path: "/turnaus/helsingin-kevatturnaus" },
  { name: "changes", path: "/muutokset" },
  { name: "style-guide", path: "/tyyli" },
];

for (const v of views) {
  test(`looks the same: ${v.name}`, async ({ page }) => {
    await page.goto(v.path);
    await page.evaluate(() => document.fonts.ready);
    await expect(page).toHaveScreenshot(`${v.name}.png`, { fullPage: true });
  });
}

test("looks the same: filter sheet", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: /^Suodata/ }).click();
  await page.evaluate(() => document.fonts.ready);
  await expect(page).toHaveScreenshot("filter-sheet.png");
});
