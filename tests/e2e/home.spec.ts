import { AxeBuilder } from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

test("home page shows a German heading", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator("html")).toHaveAttribute("lang", "de");
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
});

test("home page has no serious accessibility violations", async ({ page }) => {
  await page.goto("/");
  const results = await new AxeBuilder({ page }).analyze();
  const serious = results.violations.filter(
    (v) => v.impact === "serious" || v.impact === "critical",
  );
  expect(serious).toEqual([]);
});

test("hero CTA links to /kerzen", async ({ page }) => {
  await page.goto("/");
  await expect(
    page.getByRole("link", { name: "Kerzen entdecken" }),
  ).toHaveAttribute("href", "/kerzen");
  await expect(
    page.getByRole("link", { name: "Geschenksets ansehen" }),
  ).toHaveAttribute("href", "/geschenksets");
});
