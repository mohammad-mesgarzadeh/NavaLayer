import { expect, test } from "@playwright/test";

const chapterIds = [
  "introduction",
  "about",
  "services",
  "selected-works",
  "workflow",
  "home-contact",
];

for (const locale of ["en", "fa"] as const) {
  test.describe(`Homepage journey / ${locale}`, () => {
    test("keeps six semantic chapters in narrative order and honest content", async ({ page }) => {
      await page.goto(`/${locale}`);
      await expect(page.locator("[data-home-chapter]")).toHaveCount(6);
      expect(
        await page.locator("[data-home-chapter]").evaluateAll((elements) => {
          return elements.map((element) => element.id);
        }),
      ).toEqual(chapterIds);
      await expect(page.getByRole("heading", { level: 1 })).toHaveCount(1);
      await expect(page.locator("#selected-works .home-project-badge")).toHaveCount(3);
      await expect(page.locator("#selected-works .home-preview-label")).toHaveCount(3);
      await expect(page.locator("#home-contact a[href$='/contact']")).toHaveCount(1);
      await expect(page.locator("#home-contact a[href^='mailto:']")).toHaveCount(0);
      await expect(page.locator(".home-contact-note")).not.toBeEmpty();
    });

    test("primary CTA uses a native work anchor and project links stay localized", async ({
      page,
    }) => {
      await page.goto(`/${locale}`);
      const cta = page.locator(".home-button-primary");
      await expect(cta).toHaveAttribute("href", "#selected-works");
      await cta.click();
      await expect(page).toHaveURL(new RegExp(`/${locale}#selected-works$`));
      await expect(page.locator(".home-project-meta h3 a").first()).toHaveAttribute(
        "href",
        `/${locale}/projects/placeholder-01`,
      );
      await page.locator(".home-project-meta h3 a").first().click();
      await expect(page).toHaveURL(new RegExp(`/${locale}/projects/placeholder-01$`));
    });

    test("services link to existing detail anchors", async ({ page }) => {
      await page.goto(`/${locale}`);
      await page.locator(".home-service-row").first().click();
      await expect(page).toHaveURL(new RegExp(`/${locale}/services#service-web-design$`));
      await expect(page.locator("#service-web-design")).toBeVisible();
    });

    for (const viewport of [
      { name: "compact mobile", width: 320, height: 740 },
      { name: "mobile", width: 390, height: 844 },
      { name: "tablet", width: 820, height: 1180 },
      { name: "desktop", width: 1440, height: 900 },
    ]) {
      test(`contains all chapter content at ${viewport.name} size`, async ({ page }) => {
        await page.setViewportSize({ width: viewport.width, height: viewport.height });
        await page.goto(`/${locale}`);
        await page.evaluate(() => document.fonts.ready);
        const containment = await page.evaluate(() => {
          const viewportWidth = document.documentElement.clientWidth;
          const selectors = [
            ".home-hero-title",
            ".home-heading",
            ".home-statement",
            ".home-service-row",
            ".home-project",
            ".home-process-track",
            ".home-contact-title",
            ".home-hero-actions",
            ".home-contact-link",
            ".home-project-badge",
            ".home-art-caption",
          ];
          const elements = selectors.flatMap((selector) => {
            return Array.from(document.querySelectorAll<HTMLElement>(selector));
          });
          const withinViewport = (rect: DOMRect) => {
            return rect.left >= -1 && rect.right <= viewportWidth + 1;
          };
          // Parent boxes alone miss text clipped by overflow-x: clip. Measure
          // text fragments too, including Persian glyphs and nested title spans.
          const readableText = elements.every((element) => {
            const walker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT);
            let node = walker.nextNode();
            while (node) {
              if (node.textContent?.trim()) {
                const range = document.createRange();
                range.selectNodeContents(node);
                if (!Array.from(range.getClientRects()).every(withinViewport)) return false;
              }
              node = walker.nextNode();
            }
            return true;
          });
          return {
            document: document.documentElement.scrollWidth <= viewportWidth + 1,
            content: elements.every((element) => withinViewport(element.getBoundingClientRect())),
            readableText,
          };
        });
        expect(containment.document).toBe(true);
        expect(containment.content).toBe(true);
        expect(containment.readableText).toBe(true);
        if (viewport.width < 1024) {
          expect(
            await page.locator("html").evaluate((element) => {
              return getComputedStyle(element).scrollSnapType;
            }),
          ).toBe("none");
        }
      });
    }

    test("reduced motion disables snap, artwork animation, and reveal animations", async ({
      page,
    }) => {
      await page.emulateMedia({ reducedMotion: "reduce" });
      await page.goto(`/${locale}`);
      expect(
        await page.locator("html").evaluate((element) => getComputedStyle(element).scrollSnapType),
      ).toBe("none");
      expect(
        await page
          .locator(".home-layer-art")
          .evaluate((element) => getComputedStyle(element).animationName),
      ).toBe("none");
      await page.locator("#workflow").scrollIntoViewIfNeeded();
      expect(
        await page.locator("[data-home-experience]").evaluate((element) => {
          return element
            .getAnimations({ subtree: true })
            .filter((animation) => animation.playState === "running").length;
        }),
      ).toBe(0);
      await expect(page.locator("#workflow h3").first()).toBeVisible();
    });

    test("chapter links are keyboard accessible and active location follows the anchor", async ({
      page,
    }) => {
      await page.setViewportSize({ width: 1600, height: 1000 });
      await page.emulateMedia({ reducedMotion: "reduce" });
      await page.goto(`/${locale}`);
      const link = page.locator("[data-chapter-link][href='#workflow']");
      await link.focus();
      await expect(link).toBeFocused();
      await page.keyboard.press("Enter");
      await expect(page).toHaveURL(new RegExp(`/${locale}#workflow$`));
      await expect(link).toHaveAttribute("aria-current", "location");
      await expect(page.locator("[data-chapter-link][aria-current]")).toHaveCount(1);
    });

    test("all chapter content is visible without JavaScript", async ({ browser }) => {
      const context = await browser.newContext({ javaScriptEnabled: false });
      try {
        const page = await context.newPage();
        await page.goto(`/${locale}`);
        await expect(page.locator("[data-home-chapter]")).toHaveCount(6);
        await expect(page.locator("#about h2")).toBeVisible();
        await expect(page.locator(".home-project-meta h3 a").first()).toBeVisible();
        await expect(page.locator(".home-service-content h3").first()).toBeVisible();
        await expect(page.locator("#home-contact h2")).toBeVisible();
        await expect(page.locator("[data-chapter-link][aria-current]")).toHaveCount(0);
      } finally {
        await context.close();
      }
    });
  });
}

test("homepage snap and closing styles do not leak into unrelated pages", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/en");
  await page.locator(".home-services-intro a[href='/en/services']").click();
  await expect(page.locator("[data-home-experience]")).toHaveCount(0);
  expect(
    await page.locator("html").evaluate((element) => getComputedStyle(element).scrollSnapType),
  ).toBe("none");
});
