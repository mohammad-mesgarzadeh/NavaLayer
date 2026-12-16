import { expect, test } from "@playwright/test";

test.describe("Locale switcher and routes", () => {
  test("switches locale while keeping the current path", async ({ page }) => {
    await page.goto("/en/services");
    await expect(page.locator("html")).toHaveAttribute("dir", "ltr");

    const switcher = page.getByRole("group", { name: "Change language" });
    await switcher.getByRole("link", { name: "فارسی" }).click();

    await expect(page).toHaveURL(/\/fa\/services$/);
    await expect(page.locator("html")).toHaveAttribute("lang", "fa");
    await expect(page.locator("html")).toHaveAttribute("dir", "rtl");
    await expect(page.getByRole("heading", { level: 1 })).toContainText("خدماتی که طراحی");

    const faSwitcher = page.getByRole("group", { name: "تغییر زبان" });
    await faSwitcher.getByRole("link", { name: "English" }).click();

    await expect(page).toHaveURL(/\/en\/services$/);
    await expect(page.locator("html")).toHaveAttribute("dir", "ltr");
  });

  test("redirects the root path to the default locale", async ({ page }) => {
    await page.goto("/");
    await expect(page).toHaveURL(/\/en$/);
    await expect(page.locator("html")).toHaveAttribute("lang", "en");
  });

  test("all localized main routes render their headings", async ({ page }) => {
    const routes: Array<{ path: string; heading: string }> = [
      { path: "/en/work", heading: "Selected work" },
      { path: "/en/services", heading: "Services that connect" },
      { path: "/en/about", heading: "Design with intent" },
      { path: "/en/contact", heading: "Let's start with a clear conversation" },
      { path: "/fa/work", heading: "آثار منتخب" },
      { path: "/fa/services", heading: "خدماتی که طراحی" },
      { path: "/fa/about", heading: "طراحی با قصد" },
      { path: "/fa/contact", heading: "با یک گفتگوی روشن" },
    ];

    for (const route of routes) {
      const response = await page.goto(route.path);
      expect(response?.status(), route.path).toBe(200);
      await expect(page.getByRole("heading", { level: 1 })).toContainText(route.heading);
    }
  });

  test("project detail pages render localized placeholder case studies", async ({ page }) => {
    await page.goto("/en/work");
    await page
      .getByRole("link", { name: /Placeholder Project 01/ })
      .first()
      .click();

    await expect(page).toHaveURL(/\/en\/projects\/placeholder-01$/);
    await expect(page.getByRole("heading", { level: 1 })).toContainText("Placeholder Project 01");
    await expect(page.getByText(/Placeholder case study —/)).toBeVisible();
    await expect(page.getByRole("heading", { name: "Overview" })).toBeVisible();

    await page.getByRole("link", { name: /Placeholder Project 02/ }).click();
    await expect(page).toHaveURL(/\/en\/projects\/placeholder-02$/);

    await page.goto("/fa/projects/placeholder-03");
    await expect(page.locator("html")).toHaveAttribute("dir", "rtl");
    await expect(page.getByRole("heading", { level: 1 })).toContainText("پروژه نمونه ۰۳");
    await expect(page.getByRole("heading", { name: "مرور کلی" })).toBeVisible();
  });

  test("unknown routes render the localized 404 page", async ({ page }) => {
    const response = await page.goto("/en/this-route-does-not-exist");
    expect(response?.status()).toBe(404);
    await expect(page.getByRole("heading", { level: 1 })).toContainText(
      "This page is on another layer.",
    );

    // The 404 must be in the server HTML (not hydration-only).
    // Read the body before navigating away, while the response is still attached.
    if (!response) {
      throw new Error("Expected the English 404 response to be available.");
    }
    const enBody = await response.text();
    expect(enBody).toContain('<html lang="en" dir="ltr"');
    expect(enBody).toContain("This page is on another layer.");

    const faResponse = await page.goto("/fa/projects/not-a-project");
    expect(faResponse?.status()).toBe(404);
    await expect(page.locator("html")).toHaveAttribute("dir", "rtl");
    await expect(page.getByRole("heading", { level: 1 })).toContainText(
      "این صفحه در لایه دیگری است.",
    );

    if (!faResponse) {
      throw new Error("Expected the Persian 404 response to be available.");
    }
    const faBody = await faResponse.text();
    expect(faBody).toContain('<html lang="fa" dir="rtl"');
    expect(faBody).toContain("این صفحه در لایه دیگری است.");

    // Direct visits to the internal 404 route also return a 404 status.
    const directResponse = await page.goto("/en/system-404");
    expect(directResponse?.status()).toBe(404);
    await expect(page.getByRole("heading", { level: 1 })).toContainText(
      "This page is on another layer.",
    );
  });

  test("localized 404 content is readable without JavaScript", async ({ browser }) => {
    const context = await browser.newContext({ javaScriptEnabled: false });
    const page = await context.newPage();

    const enResponse = await page.goto("/en/this-route-does-not-exist");
    expect(enResponse?.status()).toBe(404);
    await expect(page.locator("html")).toHaveAttribute("lang", "en");
    await expect(page.locator("html")).toHaveAttribute("dir", "ltr");
    await expect(page.getByRole("heading", { level: 1 })).toContainText(
      "This page is on another layer.",
    );

    const faResponse = await page.goto("/fa/projects/not-a-project");
    expect(faResponse?.status()).toBe(404);
    await expect(page.locator("html")).toHaveAttribute("lang", "fa");
    await expect(page.locator("html")).toHaveAttribute("dir", "rtl");
    await expect(page.getByRole("heading", { level: 1 })).toContainText(
      "این صفحه در لایه دیگری است.",
    );

    await context.close();
  });

  test("sitemap, robots, and OG image are served", async ({ request }) => {
    const sitemap = await request.get("/sitemap.xml");
    expect(sitemap.status()).toBe(200);
    const sitemapBody = await sitemap.text();
    expect(sitemapBody).toContain("https://your-domain.example/en");
    expect(sitemapBody).toContain("https://your-domain.example/fa/work");
    expect(sitemapBody).toContain("https://your-domain.example/en/projects/placeholder-01");

    const robots = await request.get("/robots.txt");
    expect(robots.status()).toBe(200);
    const robotsBody = await robots.text();
    expect(robotsBody).toContain("Sitemap: https://your-domain.example/sitemap.xml");

    const ogImage = await request.get("/images/og-image.png");
    expect(ogImage.status()).toBe(200);
    expect(ogImage.headers()["content-type"]).toContain("image/png");
  });
});
