import { expect, test } from "@playwright/test";

test.describe("Navigation", () => {
  test("desktop navigation moves between English pages and marks the active link", async ({
    page,
  }) => {
    await page.goto("/en");

    const primaryNav = page.getByRole("navigation", { name: "Primary navigation" });
    await primaryNav.getByRole("link", { name: "Work" }).click();

    await expect(page).toHaveURL(/\/en\/work$/);
    await expect(page.getByRole("heading", { level: 1 })).toContainText("Selected work");
    await expect(primaryNav.getByRole("link", { name: "Work" })).toHaveAttribute(
      "aria-current",
      "page",
    );

    await primaryNav.getByRole("link", { name: "Services" }).click();
    await expect(page).toHaveURL(/\/en\/services$/);
    await expect(primaryNav.getByRole("link", { name: "Services" })).toHaveAttribute(
      "aria-current",
      "page",
    );
  });

  test("mobile navigation opens the sheet and navigates", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/en");

    await expect(page.getByRole("navigation", { name: "Primary navigation" })).toBeHidden();

    await page.getByRole("button", { name: "Open menu" }).click();

    const dialog = page.getByRole("dialog");
    await expect(dialog).toBeVisible();
    await expect(dialog.getByRole("navigation", { name: "Mobile navigation" })).toBeVisible();

    await dialog.getByRole("link", { name: /About/ }).click();

    await expect(page).toHaveURL(/\/en\/about$/);
    await expect(page.getByRole("dialog")).toBeHidden();
    await expect(page.getByRole("heading", { level: 1 })).toContainText("Design with intent");
  });

  test("mobile navigation is localized in Persian and RTL", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/fa");

    await page.getByRole("button", { name: "باز کردن منو" }).click();
    const dialog = page.getByRole("dialog");
    await expect(dialog).toBeVisible();
    await expect(dialog.getByRole("link", { name: /تماس/ })).toBeVisible();
    await expect(page.locator("html")).toHaveAttribute("dir", "rtl");
  });

  test("footer navigation and skip link are accessible", async ({ page }) => {
    await page.goto("/en");
    await page.keyboard.press("Tab");

    await expect(page.getByRole("link", { name: "Skip to content" })).toBeFocused();

    const footerNav = page.getByRole("navigation", { name: "Footer navigation" });
    await expect(footerNav.getByRole("link", { name: "About" })).toBeVisible();
  });
});
