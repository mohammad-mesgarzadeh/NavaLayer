import { expect, test } from "@playwright/test";

const EN_FILTERS = ["All", "Web Design", "UI/UX", "Frontend", "Full Stack"];
const FA_FILTERS = ["همه", "طراحی وب", "UI/UX", "فرانت‌اند", "فول‌استک"];

const EN_PROJECT_TITLES = [
  "Placeholder Project 01",
  "Placeholder Project 02",
  "Placeholder Project 03",
  "Placeholder Project 04",
];

test.describe("Portfolio / Work page", () => {
  test("renders the English portfolio hero, derived filters, projects, and CTA", async ({
    page,
  }) => {
    await page.goto("/en/work");

    await expect(page.locator("html")).toHaveAttribute("lang", "en");
    await expect(page.locator("html")).toHaveAttribute("dir", "ltr");

    await expect(page).toHaveTitle(/Work — NavaLayer/);
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
      "href",
      "https://your-domain.example/en/work",
    );
    await expect(page.locator('link[rel="alternate"][hreflang="fa"]')).toHaveAttribute(
      "href",
      "https://your-domain.example/fa/work",
    );
    await expect(page.locator('meta[property="og:title"]')).toHaveAttribute(
      "content",
      "Work — NavaLayer",
    );

    const heading = page.getByRole("heading", { level: 1 });
    await expect(page.getByRole("heading", { level: 1 })).toHaveCount(1);
    await expect(heading).toContainText("Selected work.");
    await expect(heading).toContainText("Built with intent.");

    await expect(
      page.getByText(
        "All projects in this archive are placeholder case studies until real work is published.",
      ),
    ).toBeVisible();
    await expect(page.getByText("4 projects in the archive")).toBeVisible();
    await expect(page.getByRole("img", { name: /overlapping project cards/i })).toBeVisible();

    const filterGroup = page.getByRole("group", { name: "Filter projects by category" });
    await expect(filterGroup).toBeVisible();
    await expect(filterGroup.getByRole("button")).toHaveCount(EN_FILTERS.length);
    for (const label of EN_FILTERS) {
      await expect(filterGroup.getByRole("button", { name: label })).toBeVisible();
    }
    await expect(filterGroup.getByRole("button", { name: "All" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    await expect(filterGroup.getByRole("button", { name: "Web Design" })).toHaveAttribute(
      "aria-pressed",
      "false",
    );

    const grid = page.locator("#portfolio-grid");
    await expect(grid.locator("article")).toHaveCount(4);
    for (const title of EN_PROJECT_TITLES) {
      await expect(page.getByRole("link", { name: new RegExp(title) })).toBeVisible();
    }
    await expect(grid.getByRole("list", { name: "Tech stack" })).toHaveCount(4);
    await expect(grid.getByText("Next.js")).toBeVisible();
    await expect(grid.getByText("Full-Stack Development · Placeholder")).toBeVisible();
    await expect(page.getByTestId("portfolio-result-count")).toHaveText("4 of 4 projects shown");

    await expect(page.locator("#contact-cta-title")).toContainText(
      "Have a project in mind? Let's shape the next layer.",
    );
    await expect(page.getByRole("link", { name: /Start a project/ })).toBeVisible();
  });

  test("filters projects, updates the live result count, and works with the keyboard", async ({
    page,
  }) => {
    await page.goto("/en/work");

    const filterGroup = page.getByRole("group", { name: "Filter projects by category" });
    const grid = page.locator("#portfolio-grid");
    const resultCount = page.getByTestId("portfolio-result-count");

    await expect(resultCount).toHaveAttribute("aria-live", "polite");

    await filterGroup.getByRole("button", { name: "UI/UX" }).click();
    await expect(filterGroup.getByRole("button", { name: "UI/UX" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    await expect(filterGroup.getByRole("button", { name: "All" })).toHaveAttribute(
      "aria-pressed",
      "false",
    );
    await expect(grid.locator("article")).toHaveCount(1);
    await expect(grid.getByRole("link", { name: /Placeholder Project 02/ })).toBeVisible();
    await expect(grid.getByRole("link", { name: /Placeholder Project 01/ })).toHaveCount(0);
    await expect(resultCount).toHaveText("1 of 4 projects shown");

    // Keyboard: return to All with Enter on the focused filter button.
    const allButton = filterGroup.getByRole("button", { name: "All" });
    await allButton.focus();
    await expect(allButton).toBeFocused();
    await expect(page.locator('[aria-controls="portfolio-grid"]')).toHaveCount(EN_FILTERS.length);
    await page.keyboard.press("Enter");
    await expect(allButton).toHaveAttribute("aria-pressed", "true");
    await expect(grid.locator("article")).toHaveCount(4);
    await expect(resultCount).toHaveText("4 of 4 projects shown");

    // Keyboard: filter to Full Stack with Space.
    const fullStackButton = filterGroup.getByRole("button", { name: "Full Stack" });
    await fullStackButton.focus();
    await page.keyboard.press("Space");
    await expect(fullStackButton).toHaveAttribute("aria-pressed", "true");
    await expect(grid.locator("article")).toHaveCount(1);
    await expect(grid.getByRole("link", { name: /Placeholder Project 04/ })).toBeVisible();
    await expect(resultCount).toHaveText("1 of 4 projects shown");
  });

  test("navigates from a filtered project card to its localized case study", async ({ page }) => {
    await page.goto("/en/work");

    const filterGroup = page.getByRole("group", { name: "Filter projects by category" });
    await filterGroup.getByRole("button", { name: "Frontend" }).click();
    await expect(page.locator("#portfolio-grid").locator("article")).toHaveCount(1);

    const cardLink = page.getByRole("link", { name: /Placeholder Project 03/ });
    await expect(cardLink).toHaveAttribute("href", /\/en\/projects\/placeholder-03$/);
    await cardLink.click();

    await expect(page).toHaveURL(/\/en\/projects\/placeholder-03$/);
    await expect(page.getByRole("heading", { level: 1 })).toContainText("Placeholder Project 03");
    await expect(page.getByRole("heading", { name: "Overview" })).toBeVisible();
  });

  test("renders the Persian portfolio in RTL with localized filters and navigation", async ({
    page,
  }) => {
    await page.goto("/fa/work");

    await expect(page.locator("html")).toHaveAttribute("lang", "fa");
    await expect(page.locator("html")).toHaveAttribute("dir", "rtl");

    const heading = page.getByRole("heading", { level: 1 });
    await expect(heading).toContainText("آثار منتخب.");
    await expect(heading).toContainText("با فکر ساخته شده‌اند.");
    await expect(page.getByText("آرشیو پروژه‌ها")).toBeVisible();
    await expect(
      page.getByText("همه پروژه‌های این آرشیو تا انتشار آثار واقعی، نمونه هستند."),
    ).toBeVisible();
    await expect(page.getByRole("img", { name: /کارت‌های پروژه‌های روی‌هم‌افتاده/ })).toBeVisible();

    const filterGroup = page.getByRole("group", {
      name: "فیلتر پروژه‌ها بر اساس دسته‌بندی",
    });
    await expect(filterGroup.getByRole("button")).toHaveCount(FA_FILTERS.length);
    for (const label of FA_FILTERS) {
      await expect(filterGroup.getByRole("button", { name: label })).toBeVisible();
    }
    await expect(page.getByTestId("portfolio-result-count")).toContainText("4 از 4");
    await expect(page.locator("#portfolio-grid article")).toHaveCount(4);

    await filterGroup.getByRole("button", { name: "طراحی وب" }).click();
    await expect(filterGroup.getByRole("button", { name: "طراحی وب" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    await expect(page.locator("#portfolio-grid article")).toHaveCount(1);
    const projectLink = page.getByRole("link", { name: /پروژه نمونه ۰۱/ });
    await expect(projectLink).toBeVisible();
    await expect(projectLink).toHaveAttribute("href", /\/fa\/projects\/placeholder-01$/);

    await expect(page.locator("#contact-cta-title")).toContainText("پروژه‌ای در ذهن دارید");
  });

  test("keeps layouts contained and filter controls touch-friendly across viewports", async ({
    page,
  }) => {
    const viewports = [
      { width: 1440, height: 1000 },
      { width: 820, height: 1100 },
      { width: 390, height: 844 },
    ];

    for (const path of ["/en/work", "/fa/work"]) {
      for (const viewport of viewports) {
        await page.setViewportSize(viewport);
        await page.goto(path);

        const overflow = await page.evaluate(
          () => document.documentElement.scrollWidth - window.innerWidth,
        );
        expect(overflow, `${path} @ ${viewport.width}px`).toBeLessThanOrEqual(1);

        const filterButtons = page.locator('[aria-controls="portfolio-grid"]');
        await expect(filterButtons).toHaveCount(5);
        for (let index = 0; index < 5; index += 1) {
          const box = await filterButtons.nth(index).boundingBox();
          expect(box, `${path} @ ${viewport.width}px filter ${index}`).not.toBeNull();
          expect(box?.height ?? 0).toBeGreaterThanOrEqual(44);
        }

        const cardBounds = await page.locator("#portfolio-grid article").evaluateAll((elements) =>
          elements.map((element) => {
            const rect = element.getBoundingClientRect();
            return { left: rect.left, right: rect.right };
          }),
        );
        expect(cardBounds).toHaveLength(4);
        for (const bounds of cardBounds) {
          expect(bounds.left, `${path} @ ${viewport.width}px`).toBeGreaterThanOrEqual(-1);
          expect(bounds.right, `${path} @ ${viewport.width}px`).toBeLessThanOrEqual(
            viewport.width + 1,
          );
        }
      }
    }
  });

  test("archive content stays visible without JavaScript and with reduced motion", async ({
    browser,
  }) => {
    const noJsContext = await browser.newContext({ javaScriptEnabled: false });
    const noJsPage = await noJsContext.newPage();
    await noJsPage.goto("/en/work");

    await expect(noJsPage.locator("html")).toHaveAttribute("dir", "ltr");
    await expect(noJsPage.getByRole("heading", { level: 1 })).toBeVisible();
    await expect(noJsPage.locator("#portfolio-grid article")).toHaveCount(4);
    await expect(noJsPage.getByRole("link", { name: /Placeholder Project 04/ })).toBeVisible();
    await expect(noJsPage.locator("#contact-cta-title")).toBeVisible();
    await noJsContext.close();

    const reducedContext = await browser.newContext({ reducedMotion: "reduce" });
    const reducedPage = await reducedContext.newPage();
    await reducedPage.goto("/en/work");

    const filterGroup = reducedPage.getByRole("group", {
      name: "Filter projects by category",
    });
    await filterGroup.getByRole("button", { name: "Web Design" }).click();
    await expect(reducedPage.locator("#portfolio-grid article")).toHaveCount(1);
    await expect(reducedPage.getByRole("link", { name: /Placeholder Project 01/ })).toBeVisible();
    await reducedContext.close();
  });
});
