import { expect, test } from "@playwright/test";

test.describe("Homepage", () => {
  test("renders English homepage with LTR direction and all core sections", async ({ page }) => {
    await page.goto("/en");

    await expect(page.locator("html")).toHaveAttribute("lang", "en");
    await expect(page.locator("html")).toHaveAttribute("dir", "ltr");
    await expect(page).toHaveTitle(/Design Beyond Pixels\./);

    const heading = page.getByRole("heading", { level: 1 });
    await expect(heading).toContainText("Design");
    await expect(heading).toContainText("Beyond");
    await expect(heading).toContainText("Pixels.");

    await expect(page.locator("#selected-works")).toBeVisible();
    await expect(page.locator("#services")).toBeVisible();
    await expect(page.locator("#workflow")).toBeVisible();
    await expect(page.locator("#about")).toBeVisible();
    await expect(page.locator("#contact-cta-title")).toBeVisible();
  });

  test("renders Persian homepage with RTL direction and localized content", async ({ page }) => {
    await page.goto("/fa");

    await expect(page.locator("html")).toHaveAttribute("lang", "fa");
    await expect(page.locator("html")).toHaveAttribute("dir", "rtl");

    const heading = page.getByRole("heading", { level: 1 });
    await expect(heading).toContainText("طراحی");
    await expect(heading).toContainText("پیکسل");

    await expect(page.getByText("آثار منتخب")).toBeVisible();
    await expect(page.getByRole("heading", { name: /کارهایی که باید حس شوند/ })).toBeVisible();
    await expect(page.getByRole("link", { name: /مشاهده نمونه‌کارها/ }).first()).toBeVisible();
  });

  test("localized metadata includes canonical, hreflang, and Open Graph tags", async ({ page }) => {
    await page.goto("/en");

    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
      "href",
      "https://your-domain.example/en",
    );
    await expect(page.locator('link[rel="alternate"][hreflang="fa"]')).toHaveAttribute(
      "href",
      "https://your-domain.example/fa",
    );
    await expect(page.locator('link[rel="alternate"][hreflang="x-default"]')).toHaveAttribute(
      "href",
      "https://your-domain.example/en",
    );
    await expect(page.locator('meta[property="og:image"]')).toHaveAttribute(
      "content",
      /\/images\/og-image\.png$/,
    );
  });

  test("content remains visible when JavaScript is disabled", async ({ browser }) => {
    const context = await browser.newContext({ javaScriptEnabled: false });
    const page = await context.newPage();

    await page.goto("/en");

    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    await expect(page.getByRole("link", { name: "Placeholder Project 01" }).first()).toBeVisible();
    await expect(page.getByRole("heading", { name: "Web Design" }).first()).toBeVisible();

    await context.close();
  });
});
