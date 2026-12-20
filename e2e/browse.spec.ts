import { expect, test } from "@playwright/test";

// The fixture set (e2e/fixtures/data) has 14 tournaments; "today" is 2026-12-20.
const count = (page: import("@playwright/test").Page) => page.locator("p", { hasText: /^\d+ turnausta/ });

test("list shows the fixture tournaments", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { name: "Valitse seuraava turnaus" })).toBeVisible();
  await expect(count(page)).toHaveText(/^14 turnausta/);
  await expect(page.getByText("Helsingin Kevätturnaus").first()).toBeVisible();
});

test("search narrows the list and is kept in the URL", async ({ page }) => {
  await page.goto("/");
  await page.getByLabel("Hae turnausta tai kaupunkia").fill("pohu");
  await expect(page).toHaveURL(/q=pohu/);
  await expect(count(page)).toHaveText(/^4 turnausta/);
  await page.getByRole("button", { name: "Poista haku" }).click();
  await expect(count(page)).toHaveText(/^14 turnausta/);
});

test("filter sheet: birth year and gender go into the URL", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: /^Suodata/ }).click();
  const sheet = page.getByRole("dialog", { name: "Suodattimet" });
  await sheet.getByRole("button", { name: "2016", exact: true }).click();
  await sheet.getByRole("button", { name: "Tytöt" }).click();
  await expect(page).toHaveURL(/v=2016/);
  await expect(page).toHaveURL(/s=T/);
  await sheet.getByRole("button", { name: /^Näytä/ }).click();
  await expect(sheet).toBeHidden();
  await expect(page.getByRole("button", { name: "Suodata (2)" })).toBeVisible();
});

test("a filtered URL opens the same view", async ({ page }) => {
  await page.goto("/?q=pohu");
  await expect(count(page)).toHaveText(/^4 turnausta/);
});

test("home town is remembered on the device", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: /^Suodata/ }).click();
  await page.getByPlaceholder("Esim. Jyväskylä").fill("Espoo");
  await expect(page.getByText("Kotikaupunki muistetaan tällä laitteella.")).toBeVisible();
  await page.goto("/");
  await expect(page.getByRole("button", { name: /^Espoo/ })).toBeVisible();
});

test("tournament page opens from the list and offers registration and calendar", async ({ page }) => {
  await page.goto("/");
  await page.getByText("Helsingin Kevätturnaus").first().click();
  await expect(page).toHaveURL(/\/turnaus\/helsingin-kevatturnaus/);
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Helsingin Kevätturnaus");
  await expect(page.getByRole("link", { name: /Ilmoittaudu/ })).toHaveAttribute("href", /^https?:\/\//);
  const download = page.waitForEvent("download");
  await page.getByRole("button", { name: "Lisää kalenteriin" }).click();
  expect((await download).suggestedFilename()).toBe("helsingin-kevatturnaus.ics");
});

test("change log lists the fixture changes", async ({ page }) => {
  await page.goto("/muutokset");
  await expect(page.getByText("FC POHU Cup").first()).toBeVisible();
});
