import { readFile } from "node:fs/promises";
import { expect, test, type Page } from "@playwright/test";

/** Data safety for the JoJo's list (docs/VISION.md step C): backup file, restore, share link. */

const now = "2026-12-20T10:00:00.000Z";
async function seedList(page: Page) {
  await page.goto("/?beta=1");
  await page.evaluate((now) => {
    const team = { id: "t1", name: "P2015 Varmuus", birth_year: 2015, gender: "P", level: null, home_town: null, created_at: now, updated_at: now };
    const saved = { id: "s1", tournament_id: "kurre-cup", team_id: "t1", status: "paid", note: "Hotelli ✓", created_at: now, updated_at: now };
    localStorage.setItem("turnauskalenteri:v1:teams", JSON.stringify({ t1: team }));
    localStorage.setItem("turnauskalenteri:v1:saved", JSON.stringify({ s1: saved }));
  }, now);
}
const kurre = (page: Page) => page.getByRole("listitem").filter({ hasText: "Kurre Cup" });

test("backup file restores the list after the browser lost it", async ({ page }) => {
  await seedList(page);
  await page.goto("/oma");
  await expect(kurre(page)).toContainText("Hotelli ✓");

  const download = page.waitForEvent("download");
  await page.getByRole("button", { name: "Lataa varmuuskopio" }).click();
  const file = await (await download).path();
  expect((await download).suggestedFilename()).toMatch(/^oma-lista-\d{4}-\d{2}-\d{2}\.json$/);
  expect(await readFile(file, "utf8")).toContain("kurre-cup");

  // The browser loses the data
  await page.evaluate(() => Object.keys(localStorage).filter((k) => k.startsWith("turnauskalenteri:v1:")).forEach((k) => localStorage.removeItem(k)));
  await page.reload();
  await expect(kurre(page)).toHaveCount(0);

  await page.getByLabel("Varmuuskopiotiedosto").setInputFiles(file);
  await expect(page.getByText("Tuodaanko 1 joukkuetta ja 1 turnausta?")).toBeVisible();
  await page.getByRole("button", { name: "Tuo listalle" }).click();
  await expect(kurre(page)).toContainText("Maksettu");
  await expect(kurre(page)).toContainText("Hotelli ✓");
});

test("a file that isn't a backup is refused", async ({ page }) => {
  await seedList(page);
  await page.goto("/oma");
  await page.getByLabel("Varmuuskopiotiedosto").setInputFiles({ name: "x.json", mimeType: "application/json", buffer: Buffer.from('{"a":1}') });
  await expect(page.getByRole("status")).toHaveText("Tiedosto ei ole tämän sivun varmuuskopio.");
});

test("share link carries the list to another browser", async ({ page, browser, browserName }) => {
  test.skip(browserName !== "chromium", "clipboard permissions are Chromium-only");
  await page.context().grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.addInitScript(() => Object.defineProperty(navigator, "share", { value: undefined }));
  await seedList(page);
  await page.goto("/oma");
  await page.getByRole("button", { name: "Jaa lista linkkinä" }).click();
  await expect(page.getByRole("status")).toContainText("Linkki kopioitu");
  const link = await page.evaluate(() => navigator.clipboard.readText());
  expect(link).toMatch(/\/oma\?beta=1#lista=/);

  const other = await browser.newPage();
  await other.goto(link);
  await expect(other.getByText("Linkissä on turnauslista")).toBeVisible();
  await other.getByRole("button", { name: "Tuo listalle" }).click();
  await expect(kurre(other)).toContainText("Maksettu");
  await expect(other).not.toHaveURL(/#lista=/);
  await other.close();
});
