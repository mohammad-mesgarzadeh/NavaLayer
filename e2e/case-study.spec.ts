import { expect, test, type Page } from "@playwright/test";

function cssTimeToMilliseconds(value: string): number {
  const numeric = Number.parseFloat(value);
  return value.trim().endsWith("ms") ? numeric : numeric * 1000;
}

async function getSectionOrder(page: Page): Promise<string[]> {
  return page
    .locator("article section[id]")
    .evaluateAll((sections) => sections.map((section) => section.id));
}

async function getSectionIndex(page: Page, sectionId: string): Promise<string | null> {
  return page.locator(`#${sectionId}`).evaluate((section) => {
    const heading = section.querySelector("h2");
    const wrapper = heading?.parentElement;
    if (!wrapper) {
      return null;
    }
    const index = Array.from(wrapper.querySelectorAll('span[aria-hidden="true"]'))
      .map((span) => span.textContent?.trim() ?? "")
      .find((text) => /^\d{2}$/.test(text));
    return index ?? null;
  });
}

test.describe("Project case study", () => {
  test("renders the complete English case study with every supported section in order", async ({
    page,
  }) => {
    const response = await page.goto("/en/projects/placeholder-01");
    expect(response?.status()).toBe(200);

    await expect(page.locator("html")).toHaveAttribute("lang", "en");
    await expect(page.locator("html")).toHaveAttribute("dir", "ltr");
    await expect(page.getByRole("heading", { level: 1 })).toHaveCount(1);
    await expect(page.getByRole("heading", { level: 1 })).toContainText("Placeholder Project 01");

    await expect(page.getByText(/^Placeholder case study —/)).toBeVisible();
    await expect(
      page.locator("article header").getByRole("img", {
        name: /Abstract geometric placeholder artwork for Placeholder Project 01/,
      }),
    ).toBeVisible();
    await expect(page.locator("article header dl dt").filter({ hasText: /^Year$/ })).toHaveCount(0);

    const expectedSections = [
      "overview",
      "challenge",
      "design-process",
      "development-process",
      "project-gallery",
      "result",
    ];
    await expect.poll(() => getSectionOrder(page)).toEqual(expectedSections);

    const indices = await Promise.all(
      expectedSections.map((sectionId) => getSectionIndex(page, sectionId)),
    );
    expect(indices).toEqual(["01", "02", "03", "04", "05", "06"]);

    await expect(
      page.locator("article section[id]").getByText("Sample content", { exact: true }),
    ).toHaveCount(6);
    await expect(page.locator("#overview-title")).toHaveText("Overview");
    await expect(page.locator("#challenge-title")).toHaveText("The challenge");
    await expect(page.locator("#design-process-title")).toHaveText("Design process");
    await expect(page.locator("#development-process-title")).toHaveText("Development process");
    await expect(page.locator("#project-gallery-title")).toHaveText("Project gallery");
    await expect(page.locator("#result-title")).toHaveText("Final result");

    const overview = page.locator("#overview");
    await expect(overview.getByRole("heading", { name: "Approach" })).toBeVisible();
    await expect(overview.getByRole("heading", { name: "Sample objectives" })).toBeVisible();
    await expect(overview.getByRole("heading", { name: "Sample scope" })).toBeVisible();
    await expect(overview.getByRole("heading", { name: "Sample role" })).toBeVisible();

    const challenge = page.locator("#challenge");
    await expect(challenge.getByRole("heading", { name: "User needs" })).toBeVisible();
    await expect(challenge.getByRole("heading", { name: "Constraints" })).toBeVisible();
    await expect(challenge.getByRole("heading", { name: "Main challenges" })).toBeVisible();

    await expect(page.locator("#design-process ol > li")).toHaveCount(5);
    await expect(page.locator("#development-process ol > li")).toHaveCount(3);

    const gallery = page.locator("#project-gallery");
    await expect(gallery.locator("figure")).toHaveCount(4);
    await expect(gallery.getByRole("button", { name: /^Open larger view:/ })).toHaveCount(4);
    await expect(gallery.getByText("Abstract placeholder", { exact: true })).toHaveCount(4);
    await expect(
      gallery.getByText(/Every visual in this gallery is an abstract placeholder/),
    ).toBeVisible();

    const result = page.locator("#result");
    await expect(result.getByRole("heading", { name: "Sample deliverables" })).toBeVisible();
    await expect(result.locator("ul").first().locator("li")).toHaveCount(3);
    await expect(result.getByRole("heading", { name: "Confirmed outcomes" })).toHaveCount(0);
    await expect(result.getByRole("link", { name: /Visit project/ })).toHaveCount(0);
    await expect(
      result.getByText(/No live project link, verified outcomes, client results/),
    ).toBeVisible();

    await expect(page.locator("#contact-cta-title")).toContainText(
      "Have a project in mind? Let's shape the next layer.",
    );
    await expect(page.getByRole("link", { name: /Start a project/ })).toBeVisible();
  });

  test("omits sections without project data and keeps section numbering contiguous", async ({
    page,
  }) => {
    // placeholder-02 has a design process but no development process.
    await page.goto("/en/projects/placeholder-02");
    await expect
      .poll(() => getSectionOrder(page))
      .toEqual(["overview", "challenge", "design-process", "project-gallery", "result"]);
    await expect(page.locator("#development-process")).toHaveCount(0);
    await expect(page.getByRole("heading", { name: "Development process" })).toHaveCount(0);
    expect(
      await Promise.all(
        ["overview", "challenge", "design-process", "project-gallery", "result"].map((id) =>
          getSectionIndex(page, id),
        ),
      ),
    ).toEqual(["01", "02", "03", "04", "05"]);
    await expect(page.locator("#design-process ol > li")).toHaveCount(5);

    // placeholder-03 has a development process but no design process.
    await page.goto("/en/projects/placeholder-03");
    await expect
      .poll(() => getSectionOrder(page))
      .toEqual(["overview", "challenge", "development-process", "project-gallery", "result"]);
    await expect(page.locator("#design-process")).toHaveCount(0);
    await expect(page.getByRole("heading", { name: "Design process" })).toHaveCount(0);
    expect(
      await Promise.all(
        ["overview", "challenge", "development-process", "project-gallery", "result"].map((id) =>
          getSectionIndex(page, id),
        ),
      ),
    ).toEqual(["01", "02", "03", "04", "05"]);
    await expect(page.locator("#development-process ol > li")).toHaveCount(5);

    // placeholder-04 contains only the overview and shows the incomplete notice.
    await page.goto("/en/projects/placeholder-04");
    await expect(page.getByRole("heading", { level: 1 })).toContainText("Placeholder Project 04");
    await expect.poll(() => getSectionOrder(page)).toEqual(["overview"]);
    expect(await getSectionIndex(page, "overview")).toBe("01");
    for (const omittedSection of [
      "challenge",
      "design-process",
      "development-process",
      "project-gallery",
      "result",
    ]) {
      await expect(page.locator(`#${omittedSection}`)).toHaveCount(0);
    }
    await expect(
      page.getByText(
        "Challenge, process, gallery, and result sections are not published for this project yet.",
      ),
    ).toBeVisible();
    await expect(
      page.locator("#overview").getByRole("heading", { name: "Approach" }),
    ).toBeVisible();
    await expect(
      page.locator("#overview").getByRole("heading", { name: "Sample objectives" }),
    ).toHaveCount(0);
    await expect(
      page.locator("#overview").getByRole("heading", { name: "Sample role" }),
    ).toHaveCount(0);
    await expect(page.getByRole("button", { name: /^Open larger view:/ })).toHaveCount(0);
    await expect(page.locator("#project-navigation")).toBeVisible();
  });

  test("renders the Persian case study in RTL with localized sections and navigation", async ({
    page,
  }) => {
    await page.goto("/fa/projects/placeholder-01");

    await expect(page.locator("html")).toHaveAttribute("lang", "fa");
    await expect(page.locator("html")).toHaveAttribute("dir", "rtl");
    await expect(page.getByRole("heading", { level: 1 })).toHaveCount(1);
    await expect(page.getByRole("heading", { level: 1 })).toContainText("پروژه نمونه ۰۱");
    await expect(page.getByText(/^پروژه نمونه — این صفحه/)).toBeVisible();
    await expect(
      page
        .locator("article header")
        .getByRole("img", { name: /اثر انتزاعی جایگزین برای پروژه نمونه ۰۱/ }),
    ).toBeVisible();
    await expect(page.locator('article header aside li [dir="ltr"]').first()).toBeVisible();

    await expect(page.locator("#overview-title")).toHaveText("مرور کلی");
    await expect(page.locator("#challenge-title")).toHaveText("چالش پروژه");
    await expect(page.locator("#design-process-title")).toHaveText("فرآیند طراحی");
    await expect(page.locator("#development-process-title")).toHaveText("فرآیند توسعه");
    await expect(page.locator("#project-gallery-title")).toHaveText("گالری پروژه");
    await expect(page.locator("#result-title")).toHaveText("نتیجه نهایی");
    await expect(
      page.locator("article section[id]").getByText("محتوای نمونه", { exact: true }),
    ).toHaveCount(6);
    await expect(
      page.locator("#result").getByRole("heading", { name: "خروجی‌های نمونه" }),
    ).toBeVisible();
    await expect(
      page.locator("#result").getByText("هیچ پیوند پروژه، نتیجه تأییدشده"),
    ).toBeVisible();

    const navigation = page.getByRole("navigation", { name: "پیمایش پروژه‌ها" });
    await expect(navigation).toBeVisible();
    await expect(navigation.getByText("پروژه قبلی", { exact: true })).toBeVisible();
    await expect(navigation.getByText("پروژه بعدی", { exact: true })).toBeVisible();
    await expect(navigation.getByRole("link", { name: /پروژه نمونه ۰۴/ })).toHaveAttribute(
      "href",
      "/fa/projects/placeholder-04",
    );
    await expect(navigation.getByRole("link", { name: /پروژه نمونه ۰۲/ })).toHaveAttribute(
      "href",
      "/fa/projects/placeholder-02",
    );
    await expect(page.locator("#contact-cta-title")).toBeVisible();
  });

  test("navigates to previous/next projects and back to the localized work archive", async ({
    page,
  }) => {
    await page.goto("/en/projects/placeholder-01");

    const navigation = page.getByRole("navigation", { name: "Project navigation" });
    const previousLink = navigation.getByRole("link", { name: /Placeholder Project 04/ });
    const nextLink = navigation.getByRole("link", { name: /Placeholder Project 02/ });
    await expect(previousLink).toHaveAttribute("href", "/en/projects/placeholder-04");
    await expect(nextLink).toHaveAttribute("href", "/en/projects/placeholder-02");

    await nextLink.click();
    await expect(page).toHaveURL(/\/en\/projects\/placeholder-02$/);
    await expect(page.getByRole("heading", { level: 1 })).toContainText("Placeholder Project 02");

    const nextNavigation = page.getByRole("navigation", { name: "Project navigation" });
    await expect(
      nextNavigation.getByRole("link", { name: /Placeholder Project 03/ }),
    ).toHaveAttribute("href", "/en/projects/placeholder-03");

    await page.getByRole("link", { name: "Back to work" }).first().click();
    await expect(page).toHaveURL(/\/en\/work$/);
    await expect(page.getByRole("heading", { level: 1 })).toContainText("Selected work");

    await page.goto("/fa/projects/placeholder-03");
    const faNavigation = page.getByRole("navigation", { name: "پیمایش پروژه‌ها" });
    await expect(faNavigation.getByRole("link", { name: /پروژه نمونه ۰۲/ })).toHaveAttribute(
      "href",
      "/fa/projects/placeholder-02",
    );
    await expect(faNavigation.getByRole("link", { name: /پروژه نمونه ۰۴/ })).toHaveAttribute(
      "href",
      "/fa/projects/placeholder-04",
    );
    await faNavigation.getByRole("link", { name: /پروژه نمونه ۰۴/ }).click();
    await expect(page).toHaveURL(/\/fa\/projects\/placeholder-04$/);
    await expect(page.getByRole("heading", { level: 1 })).toContainText("پروژه نمونه ۰۴");

    await page.getByRole("link", { name: "بازگشت به نمونه‌کارها" }).first().click();
    await expect(page).toHaveURL(/\/fa\/work$/);
  });

  test("opens the accessible gallery lightbox, navigates with controls and keyboard, and restores focus", async ({
    page,
  }) => {
    await page.goto("/en/projects/placeholder-01");

    const gallery = page.locator("#project-gallery");
    await expect(gallery.locator("figure")).toHaveCount(4);
    await expect(gallery.locator("figure button")).toHaveCount(4);
    for (const name of [
      "Desktop composition",
      "Mobile reading flow",
      "Section detail",
      "Visual system",
    ]) {
      await expect(page.getByRole("button", { name: `Open larger view: ${name}` })).toBeVisible();
    }

    const firstTrigger = page.getByRole("button", {
      name: "Open larger view: Desktop composition",
    });
    await firstTrigger.focus();
    await expect(firstTrigger).toBeFocused();
    await page.keyboard.press("Enter");

    const dialog = page.getByRole("dialog");
    await expect(dialog).toBeVisible();
    await expect(dialog).toHaveAccessibleName("Desktop composition");
    await expect(dialog).toHaveAccessibleDescription(
      "Abstract desktop layout placeholder — not a real screenshot.",
    );
    await expect(dialog.getByText("Abstract placeholder", { exact: true })).toBeVisible();
    await expect(
      dialog.getByRole("img", {
        name: "Abstract layered desktop layout placeholder for Placeholder Project 01.",
      }),
    ).toBeVisible();
    await expect
      .poll(() =>
        dialog.evaluate(
          (node) => document.activeElement === node || node.contains(document.activeElement),
        ),
      )
      .toBe(true);

    await dialog.getByRole("button", { name: "Next image" }).click();
    await expect(dialog).toHaveAccessibleName("Mobile reading flow");
    await expect(dialog.getByRole("heading", { name: "Mobile reading flow" })).toBeVisible();
    await expect(dialog.getByText("02 / 04", { exact: true })).toBeVisible();

    await page.keyboard.press("ArrowRight");
    await expect(dialog.getByRole("heading", { name: "Section detail" })).toBeVisible();
    await expect(dialog.getByText("03 / 04", { exact: true })).toBeVisible();

    await page.keyboard.press("ArrowLeft");
    await expect(dialog.getByRole("heading", { name: "Mobile reading flow" })).toBeVisible();
    await expect(dialog.getByText("02 / 04", { exact: true })).toBeVisible();

    await dialog.getByRole("button", { name: "Previous image" }).click();
    await expect(dialog).toHaveAccessibleName("Desktop composition");

    await page.keyboard.press("Escape");
    await expect(page.getByRole("dialog")).toBeHidden();
    await expect(firstTrigger).toBeFocused();

    const secondTrigger = page.getByRole("button", {
      name: "Open larger view: Mobile reading flow",
    });
    await secondTrigger.click();
    const reopened = page.getByRole("dialog");
    await expect(reopened).toBeVisible();
    await reopened.getByRole("button", { name: "Close" }).click();
    await expect(page.getByRole("dialog")).toBeHidden();
    await expect(secondTrigger).toBeFocused();
  });

  test("localizes and mirrors gallery controls and keyboard direction in Persian RTL", async ({
    page,
  }) => {
    await page.goto("/fa/projects/placeholder-01");

    const trigger = page.getByRole("button", {
      name: "باز کردن نمای بزرگ‌تر: ترکیب دسکتاپ",
    });
    await trigger.click();

    const dialog = page.getByRole("dialog");
    await expect(dialog).toBeVisible();
    await expect(dialog).toHaveAccessibleName("ترکیب دسکتاپ");
    await expect(dialog.getByRole("button", { name: "بستن" })).toBeVisible();
    await expect(dialog.getByRole("button", { name: "تصویر قبلی" })).toBeVisible();
    await expect(dialog.getByRole("button", { name: "تصویر بعدی" })).toBeVisible();
    await expect(dialog.getByText("جایگزین انتزاعی", { exact: true })).toBeVisible();

    // In RTL, ArrowRight moves to the previous item (wrapping to the fourth item).
    await page.keyboard.press("ArrowRight");
    await expect(dialog.getByRole("heading", { name: "سیستم بصری" })).toBeVisible();
    await expect(dialog.getByText("04 / 04", { exact: true })).toBeVisible();

    await page.keyboard.press("ArrowLeft");
    await expect(dialog.getByRole("heading", { name: "ترکیب دسکتاپ" })).toBeVisible();
    await expect(dialog.getByText("01 / 04", { exact: true })).toBeVisible();

    await dialog.getByRole("button", { name: "تصویر بعدی" }).click();
    await expect(dialog.getByRole("heading", { name: "جریان خواندن موبایل" })).toBeVisible();
    await expect(dialog.getByText("02 / 04", { exact: true })).toBeVisible();

    await dialog.getByRole("button", { name: "تصویر قبلی" }).click();
    await expect(dialog.getByRole("heading", { name: "ترکیب دسکتاپ" })).toBeVisible();

    await page.keyboard.press("Escape");
    await expect(page.getByRole("dialog")).toBeHidden();
    await expect(trigger).toBeFocused();
  });

  test("keeps lightbox controls touch-friendly and contained on a mobile viewport", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/fa/projects/placeholder-01");

    await page.getByRole("button", { name: "باز کردن نمای بزرگ‌تر: ترکیب دسکتاپ" }).click();
    const dialog = page.getByRole("dialog");
    await expect(dialog).toBeVisible();

    for (const name of ["بستن", "تصویر قبلی", "تصویر بعدی"]) {
      const control = dialog.getByRole("button", { name });
      const box = await control.boundingBox();
      expect(box, name).not.toBeNull();
      expect(box?.width ?? 0, name).toBeGreaterThanOrEqual(44);
      expect(box?.height ?? 0, name).toBeGreaterThanOrEqual(44);
    }

    const metrics = await dialog.evaluate((node) => {
      const rect = node.getBoundingClientRect();
      return {
        left: rect.left,
        right: rect.right,
        horizontalOverflow: node.scrollWidth - node.clientWidth,
      };
    });
    expect(metrics.left).toBeGreaterThanOrEqual(-1);
    expect(metrics.right).toBeLessThanOrEqual(391);
    expect(metrics.horizontalOverflow).toBeLessThanOrEqual(1);

    await page.keyboard.press("Escape");
    await expect(page.getByRole("dialog")).toBeHidden();
  });

  test("publishes localized metadata for valid slugs and localized 404s with noindex for invalid slugs", async ({
    page,
  }) => {
    await page.goto("/en/projects/placeholder-01");
    await expect(page).toHaveTitle("Placeholder Project 01 — NavaLayer");
    await expect(page.locator('meta[name="description"]')).toHaveAttribute(
      "content",
      "A placeholder slot for a premium marketing website. Replace this copy with a real project narrative.",
    );
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
      "href",
      "https://your-domain.example/en/projects/placeholder-01",
    );
    await expect(page.locator('link[rel="alternate"][hreflang="en"]')).toHaveAttribute(
      "href",
      "https://your-domain.example/en/projects/placeholder-01",
    );
    await expect(page.locator('link[rel="alternate"][hreflang="fa"]')).toHaveAttribute(
      "href",
      "https://your-domain.example/fa/projects/placeholder-01",
    );
    await expect(page.locator('link[rel="alternate"][hreflang="x-default"]')).toHaveAttribute(
      "href",
      "https://your-domain.example/en/projects/placeholder-01",
    );
    await expect(page.locator('meta[property="og:title"]')).toHaveAttribute(
      "content",
      "Placeholder Project 01 — NavaLayer",
    );
    await expect(page.locator('meta[property="og:description"]')).toHaveAttribute(
      "content",
      /A placeholder slot for a premium marketing website/,
    );
    await expect(page.locator('meta[property="og:url"]')).toHaveAttribute(
      "content",
      "https://your-domain.example/en/projects/placeholder-01",
    );
    await expect(page.locator('meta[property="og:locale"]')).toHaveAttribute("content", "en_US");
    await expect(page.locator('meta[name="twitter:title"]')).toHaveAttribute(
      "content",
      "Placeholder Project 01 — NavaLayer",
    );
    await expect(page.locator('meta[name="twitter:card"]')).toHaveAttribute(
      "content",
      "summary_large_image",
    );

    await page.goto("/fa/projects/placeholder-03");
    await expect(page).toHaveTitle("پروژه نمونه ۰۳ — NavaLayer");
    await expect(page.locator('meta[name="description"]')).toHaveAttribute(
      "content",
      "جایگاه یک پروژه نمونه برای اپلیکیشن وب با تمرکز بر کارایی. این متن را با یک روایت مهندسی واقعی جایگزین کنید.",
    );
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
      "href",
      "https://your-domain.example/fa/projects/placeholder-03",
    );
    await expect(page.locator('link[rel="alternate"][hreflang="en"]')).toHaveAttribute(
      "href",
      "https://your-domain.example/en/projects/placeholder-03",
    );
    await expect(page.locator('link[rel="alternate"][hreflang="fa"]')).toHaveAttribute(
      "href",
      "https://your-domain.example/fa/projects/placeholder-03",
    );
    await expect(page.locator('link[rel="alternate"][hreflang="x-default"]')).toHaveAttribute(
      "href",
      "https://your-domain.example/en/projects/placeholder-03",
    );
    await expect(page.locator('meta[property="og:title"]')).toHaveAttribute(
      "content",
      "پروژه نمونه ۰۳ — NavaLayer",
    );
    await expect(page.locator('meta[property="og:description"]')).toHaveAttribute(
      "content",
      /جایگاه یک پروژه نمونه برای اپلیکیشن وب/,
    );
    await expect(page.locator('meta[property="og:url"]')).toHaveAttribute(
      "content",
      "https://your-domain.example/fa/projects/placeholder-03",
    );
    await expect(page.locator('meta[property="og:locale"]')).toHaveAttribute("content", "fa_IR");

    const enNotFound = await page.goto("/en/projects/placeholder-99");
    expect(enNotFound?.status()).toBe(404);
    await expect(page).toHaveTitle("404 — NavaLayer");
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute(
      "content",
      "noindex, nofollow",
    );
    await expect(page.getByRole("heading", { level: 1 })).toContainText(
      "This page is on another layer.",
    );

    const faNotFound = await page.goto("/fa/projects/not-a-project");
    expect(faNotFound?.status()).toBe(404);
    await expect(page).toHaveTitle("۴۰۴ — NavaLayer");
    await expect(page.locator("html")).toHaveAttribute("dir", "rtl");
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute(
      "content",
      "noindex, nofollow",
    );
    await expect(page.getByRole("heading", { level: 1 })).toContainText(
      "این صفحه در لایه دیگری است.",
    );
  });

  test("keeps case study content visible without JavaScript", async ({ browser }) => {
    const context = await browser.newContext({
      javaScriptEnabled: false,
      viewport: { width: 1440, height: 1000 },
    });
    const page = await context.newPage();

    await page.goto("/en/projects/placeholder-01");
    await expect(page.getByRole("heading", { level: 1 })).toContainText("Placeholder Project 01");
    await expect(page.locator("#overview-title")).toBeVisible();
    await expect(page.locator("#development-process-title")).toBeVisible();
    await expect(page.locator("#project-gallery figure")).toHaveCount(4);
    await expect(
      page.getByRole("button", { name: "Open larger view: Desktop composition" }),
    ).toBeVisible();
    await expect(page.locator("#result-title")).toBeVisible();
    const navigation = page.getByRole("navigation", { name: "Project navigation" });
    await expect(navigation.getByRole("link", { name: /Placeholder Project 02/ })).toBeVisible();
    await expect(page.locator("#contact-cta-title")).toBeVisible();

    await page.goto("/fa/projects/placeholder-03");
    await expect(page.locator("html")).toHaveAttribute("dir", "rtl");
    await expect(page.getByRole("heading", { level: 1 })).toContainText("پروژه نمونه ۰۳");
    await expect(page.locator("#overview-title")).toBeVisible();
    await expect(page.locator("#development-process-title")).toBeVisible();
    await expect(page.locator("#project-gallery figure")).toHaveCount(4);
    await expect(
      page.getByRole("button", { name: "باز کردن نمای بزرگ‌تر: پوسته اپلیکیشن" }),
    ).toBeVisible();
    await expect(page.locator("#contact-cta-title")).toBeVisible();

    await context.close();
  });

  test("shows content immediately and keeps the gallery usable with reduced motion", async ({
    browser,
  }) => {
    const context = await browser.newContext({
      reducedMotion: "reduce",
      viewport: { width: 1440, height: 1000 },
    });
    const page = await context.newPage();
    await page.goto("/en/projects/placeholder-01");

    const heading = page.locator("#case-study-title");
    await expect(heading).toBeVisible();
    const motionStyles = await heading.evaluate((element) => {
      const style = getComputedStyle(element);
      return {
        opacity: style.opacity,
        animationDuration: style.animationDuration,
        animationDelay: style.animationDelay,
      };
    });
    expect(motionStyles.opacity).toBe("1");
    expect(cssTimeToMilliseconds(motionStyles.animationDuration)).toBeLessThanOrEqual(0.02);
    expect(cssTimeToMilliseconds(motionStyles.animationDelay)).toBeLessThanOrEqual(0.02);

    const revealStyles = await page.locator("#contact-cta-title").evaluate((element) => {
      const wrapper = element.closest("[data-reveal]") ?? element;
      const style = getComputedStyle(wrapper);
      return { opacity: style.opacity, transform: style.transform };
    });
    expect(revealStyles.opacity).toBe("1");
    expect(revealStyles.transform).toBe("none");

    await page.getByRole("button", { name: "Open larger view: Desktop composition" }).click();
    await expect(page.getByRole("dialog")).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(page.getByRole("dialog")).toBeHidden();

    await context.close();
  });

  test("keeps layouts contained, mirrored, and touch-friendly across locales and viewports", async ({
    page,
  }) => {
    const viewports = [
      { width: 1440, height: 1000 },
      { width: 820, height: 1100 },
      { width: 390, height: 844 },
    ];
    const cases = [
      { locale: "en", direction: "ltr", slug: "placeholder-01" },
      { locale: "en", direction: "ltr", slug: "placeholder-04" },
      { locale: "fa", direction: "rtl", slug: "placeholder-01" },
      { locale: "fa", direction: "rtl", slug: "placeholder-04" },
    ] as const;

    for (const entry of cases) {
      for (const viewport of viewports) {
        const label = `/${entry.locale}/projects/${entry.slug} @ ${viewport.width}px`;
        await page.setViewportSize(viewport);
        await page.goto(`/${entry.locale}/projects/${entry.slug}`);
        await expect(page.locator("html")).toHaveAttribute("dir", entry.direction);

        const overflow = await page.evaluate(
          () => document.documentElement.scrollWidth - window.innerWidth,
        );
        expect(overflow, label).toBeLessThanOrEqual(1);

        const boxProblems = await page.evaluate(() => {
          const selectors = [
            "article header figure",
            "article section",
            "#project-navigation nav a",
          ];
          const problems: string[] = [];
          for (const selector of selectors) {
            for (const element of Array.from(document.querySelectorAll(selector))) {
              const rect = element.getBoundingClientRect();
              if (rect.width > 0 && (rect.left < -1 || rect.right > window.innerWidth + 1)) {
                problems.push(`${selector}: ${Math.round(rect.left)}..${Math.round(rect.right)}`);
              }
            }
          }
          return problems;
        });
        expect(boxProblems, label).toEqual([]);

        const navigation = page.locator("#project-navigation nav a");
        await expect(navigation).toHaveCount(2);

        if (entry.slug === "placeholder-01") {
          await expect(page.locator("#project-gallery figure")).toHaveCount(4);
          const galleryProblems = await page.locator("#project-gallery li").evaluateAll(
            (items, width) =>
              items.flatMap((item) => {
                const rect = item.getBoundingClientRect();
                return rect.left < -1 || rect.right > width + 1
                  ? [`${Math.round(rect.left)}..${Math.round(rect.right)}`]
                  : [];
              }),
            viewport.width,
          );
          expect(galleryProblems, label).toEqual([]);
        }

        if (entry.slug === "placeholder-01" && viewport.width === 1440) {
          const columns = await page.evaluate(() => {
            const title = document.getElementById("case-study-title")?.getBoundingClientRect();
            const aside = document.querySelector("article header aside")?.getBoundingClientRect();
            return title && aside ? { titleLeft: title.left, asideLeft: aside.left } : null;
          });
          expect(columns, label).not.toBeNull();
          if (entry.direction === "ltr") {
            expect(columns!.titleLeft, label).toBeLessThan(columns!.asideLeft);
          } else {
            expect(columns!.titleLeft, label).toBeGreaterThan(columns!.asideLeft);
          }
        }

        if (viewport.width === 390) {
          for (const selector of ["#project-gallery figure button", "#project-navigation nav a"]) {
            const heights = await page
              .locator(selector)
              .evaluateAll((elements) =>
                elements.map((element) => element.getBoundingClientRect().height),
              );
            for (const height of heights) {
              expect(height, `${label} ${selector}`).toBeGreaterThanOrEqual(44);
            }
          }
        }
      }
    }
  });
});
