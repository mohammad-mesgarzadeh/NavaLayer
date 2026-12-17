import { expect, test } from "@playwright/test";

test.describe("Contact form (front-end preview)", () => {
  test("validates required fields and shows localized errors", async ({ page }) => {
    await page.goto("/en/contact");

    await page.getByRole("button", { name: "Send message" }).click();

    await expect(page.getByText("Please enter your name (at least 2 characters).")).toBeVisible();
    await expect(page.getByText("Please enter a valid email address.")).toBeVisible();
    await expect(page.getByText("Please select a project type.")).toBeVisible();
    await expect(
      page.getByText("Please add a little more detail (at least 20 characters)."),
    ).toBeVisible();

    await expect(page.getByText(/no message was sent or stored/i)).toHaveCount(0);
  });

  test("shows preview notice after valid submission without sending a request", async ({
    page,
  }) => {
    await page.goto("/en/contact");

    const writeRequests: string[] = [];
    page.on("request", (request) => {
      if (request.method() !== "GET") {
        writeRequests.push(`${request.method()} ${request.url()}`);
      }
    });

    await page.getByLabel(/Name/).fill("Test Person");
    await page.getByLabel(/Email/).fill("not-an-email");
    await page.getByLabel(/Project Type/).selectOption("website");
    await page
      .getByLabel(/Project Details/)
      .fill("A placeholder message with enough detail to pass validation.");
    await page.getByRole("button", { name: "Send message" }).click();

    await expect(page.getByText("Please enter a valid email address.")).toBeVisible();

    await page.getByLabel(/Email/).fill("test@example.com");
    await page.getByRole("button", { name: "Send message" }).click();

    await expect(
      page.getByText(/no message was sent or stored. Backend delivery will be connected/i),
    ).toBeVisible();
    expect(writeRequests).toEqual([]);
  });

  test("Persian form is localized and RTL", async ({ page }) => {
    await page.goto("/fa/contact");

    await expect(page.locator("html")).toHaveAttribute("dir", "rtl");
    await page.getByRole("button", { name: "ارسال پیام" }).click();
    await expect(page.getByText("لطفاً نام خود را وارد کنید")).toBeVisible();
    await expect(page.getByText("لطفاً یک نوع پروژه انتخاب کنید.")).toBeVisible();
  });
});
