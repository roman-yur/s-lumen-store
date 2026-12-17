import { expect, test } from "@playwright/test";

// Public URLs that worked before the i18n foundation. They must keep the
// same paths and status codes (German has no locale prefix).
const OK_URLS = [
  "/",
  "/impressum",
  "/datenschutz",
  "/agb",
  "/widerruf",
  "/versand-zahlung",
  "/studio",
  "/studio/vision",
];

const NOT_FOUND_URLS = [
  "/kerzen",
  "/warenkorb",
  "/xyz",
  "/en",
  "/en/impressum",
  "/en/candles",
];

test.describe("public URLs stay stable", () => {
  for (const url of OK_URLS) {
    test(`${url} returns 200`, async ({ request }) => {
      const response = await request.get(url);
      expect(response.status()).toBe(200);
    });
  }

  for (const url of NOT_FOUND_URLS) {
    test(`${url} returns 404`, async ({ request }) => {
      const response = await request.get(url);
      expect(response.status()).toBe(404);
    });
  }

  test("/api/revalidate rejects GET with 405", async ({ request }) => {
    const response = await request.get("/api/revalidate");
    expect(response.status()).toBe(405);
  });

  test("the home page is German", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator("html")).toHaveAttribute("lang", "de");
  });
});
