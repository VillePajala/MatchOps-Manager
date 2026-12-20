import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

// Accessibility: no serious or critical axe findings (contrast, labels, roles) on the main views.
for (const path of ["/", "/turnaus/helsingin-kevatturnaus", "/muutokset", "/tyyli"]) {
  test(`accessible: ${path}`, async ({ page }) => {
    await page.goto(path);
    // Cards fade in; measuring contrast mid-animation reports false failures, so wait until all are finished.
    await page.waitForFunction(() => document.getAnimations().every((a) => a.playState === "finished" || a.playState === "idle"));
    const { violations } = await new AxeBuilder({ page }).analyze();
    const serious = violations.filter((v) => v.impact === "serious" || v.impact === "critical");
    expect(serious.map((v) => `${v.id}: ${v.help} (${v.nodes.length})`)).toEqual([]);
  });
}

test("accessible: filter sheet", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: /^Suodata/ }).click();
  await page.waitForFunction(() => document.getAnimations().every((a) => a.playState === "finished" || a.playState === "idle"));
  const { violations } = await new AxeBuilder({ page }).include('[role="dialog"]').analyze();
  expect(violations.filter((v) => v.impact === "serious" || v.impact === "critical").map((v) => `${v.id}: ${v.help} (${v.nodes.length})`)).toEqual([]);
});
