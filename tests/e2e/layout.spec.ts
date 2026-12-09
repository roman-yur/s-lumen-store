import { AxeBuilder } from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

const LEGAL = [
  ["Impressum", "/impressum"],
  ["Datenschutz", "/datenschutz"],
  ["AGB", "/agb"],
  ["Widerruf", "/widerruf"],
  ["Versand & Zahlung", "/versand-zahlung"],
] as const;

test("footer links to every legal page and each returns 200", async ({
  page,
  request,
}) => {
  await page.goto("/");
  const footer = page.getByRole("contentinfo");
  for (const [name, href] of LEGAL) {
    await expect(
      footer.getByRole("link", { name, exact: true }),
    ).toHaveAttribute("href", href);
    expect((await request.get(href)).status()).toBe(200);
  }
});

test("skip link targets the main content", async ({ page }) => {
  await page.goto("/");
  await page.keyboard.press("Tab");
  const skip = page.getByRole("link", { name: "Zum Inhalt springen" });
  await expect(skip).toBeFocused();
  await expect(skip).toHaveAttribute("href", "#main");
});

test("desktop shows the nav, mobile shows the burger", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/");
  await expect(
    page.getByRole("navigation", { name: "Hauptnavigation" }),
  ).toBeVisible();
  await expect(page.getByRole("button", { name: "Menü öffnen" })).toBeHidden();
  await page.setViewportSize({ width: 360, height: 800 });
  await expect(page.getByRole("button", { name: "Menü öffnen" })).toBeVisible();
});

test.describe("mobile menu", () => {
  test.use({ viewport: { width: 360, height: 800 } });

  test("keyboard: open, trap focus, Esc returns focus", async ({ page }) => {
    await page.goto("/");
    const burger = page.getByRole("button", { name: "Menü öffnen" });
    await burger.focus();
    await page.keyboard.press("Enter");
    const menu = page.getByRole("navigation", { name: "Hauptmenü" });
    await expect(menu).toBeVisible();
    await expect(menu.getByRole("link", { name: "Kerzen" })).toBeFocused();
    for (let i = 0; i < 8; i++) {
      await page.keyboard.press("Tab");
      const inside = await page.evaluate(
        () => !!document.activeElement?.closest("div.lg\\:hidden"),
      );
      expect(inside).toBe(true);
    }
    await page.keyboard.press("Escape");
    await expect(menu).toBeHidden();
    await expect(
      page.getByRole("button", { name: "Menü öffnen" }),
    ).toBeFocused();
  });

  test("axe: no violations closed and open", async ({ page }) => {
    await page.goto("/");
    expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
    await page.getByRole("button", { name: "Menü öffnen" }).click();
    expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
  });
});
