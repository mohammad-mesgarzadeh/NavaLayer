import { expect, test } from "@playwright/test";

test.describe("Security baseline", () => {
  test("serves baseline security headers on pages, 404s, and static assets", async ({
    request,
  }) => {
    const paths = ["/en", "/fa/work", "/en/this-route-does-not-exist", "/images/og-image.png"];

    for (const path of paths) {
      const response = await request.get(path);
      const headers = response.headers();

      expect(headers["x-content-type-options"], path).toBe("nosniff");
      expect(headers["x-frame-options"], path).toBe("DENY");
      expect(headers["content-security-policy"], path).toBe("frame-ancestors 'none'");
      expect(headers["referrer-policy"], path).toBe("strict-origin-when-cross-origin");
      expect(headers["permissions-policy"], path).toBe("camera=(), microphone=(), geolocation=()");
      expect(headers["x-powered-by"], path).toBeUndefined();
    }
  });

  test("keeps no-JavaScript contact form values out of the URL", async ({ browser }) => {
    const context = await browser.newContext({ javaScriptEnabled: false });
    const page = await context.newPage();

    await page.goto("/en/contact");
    await expect(page.locator("#contact-form")).toHaveAttribute("method", "post");

    await page.locator("#name").fill("Test Person");
    await page.locator("#email").fill("private@example.com");
    await page.locator("#projectType").selectOption("website");
    await page
      .locator("#message")
      .fill("A private test message that should never appear in the URL.");

    await Promise.all([
      page.waitForNavigation(),
      page.locator("#contact-form button[type='submit']").click(),
    ]);

    expect(page.url()).not.toContain("private");
    expect(page.url()).not.toContain("email=");
    expect(page.url()).not.toContain("message=");

    await context.close();
  });
});
