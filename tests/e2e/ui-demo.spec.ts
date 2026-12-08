import { AxeBuilder } from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

// The /_dev/ui demo page renders only outside production builds
// (it returns 404 when NODE_ENV=production). When PLAYWRIGHT_DEV=1 is set,
// the Playwright web server starts `pnpm dev` instead of `pnpm start`.
const runsAgainstDevServer = process.env.PLAYWRIGHT_DEV === "1";

test.describe("/_dev/ui demo page", () => {
  test.skip(
    !runsAgainstDevServer,
    "requires PLAYWRIGHT_DEV=1 (next dev), because /_dev/ui 404s in production builds",
  );

  test("shows every component variant", async ({ page }) => {
    await page.goto("/_dev/ui");
    await expect(
      page.getByRole("heading", { level: 1, name: "UI-Bausteine" }),
    ).toBeVisible();
    await expect(page.getByRole("heading", { name: "Button" })).toBeVisible();
    for (const name of ["Primär", "Sekundär", "Ghost"]) {
      await expect(page.getByText(name, { exact: true })).toBeVisible();
    }
    for (const label of ["Neutral", "Neu", "Bestseller", "Limitiert"]) {
      await expect(
        page.locator("span.uppercase", { hasText: label }).first(),
      ).toBeVisible();
    }
    await expect(
      page.getByRole("heading", { name: "Unsere Kerzen" }),
    ).toBeVisible();
  });

  test("is keyboard operable with a visible focus indicator", async ({
    page,
  }) => {
    await page.goto("/_dev/ui");
    await page.keyboard.press("Tab");
    const focused = page.locator(":focus-visible");
    await expect(focused).toBeVisible();
    await expect(focused).toHaveRole("button");
  });

  test("has no serious or critical accessibility violations", async ({
    page,
  }) => {
    await page.goto("/_dev/ui");
    const results = await new AxeBuilder({ page }).analyze();
    const blocking = results.violations.filter((violation) =>
      ["serious", "critical"].includes(violation.impact ?? ""),
    );
    expect(blocking).toEqual([]);
  });

  test("limited badge has sufficient contrast on light surfaces", async ({
    page,
  }) => {
    await page.goto("/_dev/ui");
    const badge = page.locator("span.uppercase", { hasText: "Limitiert" });

    for (const surface of ["background", "card", "muted"]) {
      await badge.evaluate((element, color) => {
        element.style.backgroundColor = `var(--color-${color})`;
      }, surface);
      const results = await new AxeBuilder({ page })
        .include("span.border-accent")
        .withRules(["color-contrast"])
        .analyze();
      expect(results.violations, surface).toEqual([]);
    }
  });
});

test.describe("/_dev/ui in production", () => {
  test.skip(
    runsAgainstDevServer,
    "production check only runs against `next start`",
  );

  test("returns 404 in a production build", async ({ page }) => {
    const response = await page.goto("/_dev/ui");
    expect(response?.status()).toBe(404);
  });

  test("is not listed in the sitemap", async ({ page }) => {
    const response = await page.goto("/sitemap.xml");
    if (response && response.status() === 200) {
      expect(await response.text()).not.toContain("/_dev/ui");
    }
  });
});
