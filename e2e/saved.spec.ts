import { expect, test } from "@playwright/test";

/** The JoJo's own list (beta, docs/VISION.md steps A-B): off by default, on with ?beta=1, kept in this browser. */

test("hidden from ordinary visitors", async ({ page }) => {
  await page.goto("/turnaus/helsingin-kevatturnaus");
  await expect(page.getByRole("link", { name: "Ilmoittaudu →" }).or(page.getByRole("link", { name: /Turnauksen sivut|Lähde/ })).first()).toBeVisible();
  await expect(page.getByRole("link", { name: "Oma lista" })).toHaveCount(0);
  await expect(page.getByRole("button", { name: /Tallenna omalle listalle/ })).toHaveCount(0);
});

test("team, saved tournament with status and note, front page opens for the team", async ({ page }) => {
  await page.goto("/?beta=1");
  await page.getByRole("link", { name: "Oma lista" }).click();
  await expect(page).toHaveURL(/\/oma$/);

  // Add a team
  await page.getByRole("button", { name: "+ Lisää joukkue" }).click();
  const sheet = page.getByRole("dialog", { name: "Joukkue" });
  await sheet.getByRole("textbox", { name: "Nimi" }).fill("P2015 Testi");
  await sheet.getByRole("combobox", { name: "Syntymävuosi" }).selectOption("2015");
  await sheet.getByRole("button", { name: "Pojat" }).click();
  await sheet.getByRole("combobox", { name: "Kotikaupunki" }).fill("Espoo");
  await sheet.getByRole("button", { name: "Tallenna" }).click();
  await expect(page.getByRole("button", { name: "P2015 Testi", pressed: true })).toBeVisible();

  // Save a tournament, set status and a note
  await page.goto("/turnaus/helsingin-kevatturnaus");
  await expect(page.getByRole("heading", { name: "Oma lista: P2015 Testi" })).toBeVisible();
  await page.getByRole("button", { name: /Tallenna omalle listalle/ }).click();
  await page.getByRole("button", { name: "Ilmoitettu" }).click();
  await expect(page.getByRole("button", { name: "Ilmoitettu", pressed: true })).toBeVisible();
  await page.getByRole("textbox", { name: "Muistiinpano" }).fill("Majoitus varattu");
  await page.getByRole("textbox", { name: "Muistiinpano" }).blur();

  // The list shows it, also after a reload
  await page.goto("/oma");
  await page.reload();
  const item = page.getByRole("listitem").filter({ hasText: "Helsingin Kevätturnaus" });
  await expect(item).toContainText("Ilmoitettu");
  await expect(item).toContainText("P2015 Testi");
  await expect(item).toContainText("Majoitus varattu");

  // The front page opens filtered for the active team, and the saved tournament is marked
  await page.goto("/");
  await expect(page).toHaveURL(/v=2015/);
  await expect(page).toHaveURL(/s=P/);
  await expect(page).toHaveURL(/koti=Espoo/);
  await expect(page.getByRole("button", { name: "P2015 Testi", pressed: true })).toBeVisible();
  await expect(page.getByRole("listitem").filter({ hasText: "Helsingin Kevätturnaus" })).toContainText("★ Ilmoitettu");

  // A shared link with its own filters is not overridden by the team
  await page.goto("/?v=2016");
  await expect(page).toHaveURL(/v=2016/);
  await expect(page).not.toHaveURL(/koti=Espoo/);

  // ?beta=0 turns it off again
  await page.goto("/?beta=0");
  await expect(page.getByRole("link", { name: "Oma lista" })).toHaveCount(0);
});
