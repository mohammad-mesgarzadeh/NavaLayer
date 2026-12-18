import { expect, test, type Page } from "@playwright/test";

const bridgeOwners = ["introduction", "about", "services", "selected-works", "workflow"];

type MatrixField = "a" | "d" | "f";

async function scrollTo(page: Page, top: number) {
  await page.evaluate((y) => {
    window.scrollTo({ top: y, left: 0, behavior: "instant" as ScrollBehavior });
  }, top);
}

function matrixValue(page: Page, selector: string, field: MatrixField) {
  return page
    .locator(selector)
    .first()
    .evaluate((element, key) => {
      const transform = getComputedStyle(element).transform;
      const matrix =
        transform === "none" ? new DOMMatrixReadOnly() : new DOMMatrixReadOnly(transform);
      return matrix[key];
    }, field);
}

function clipInset(page: Page, selector: string) {
  return page
    .locator(selector)
    .first()
    .evaluate((element) => {
      const clipPath = getComputedStyle(element).clipPath;
      if (clipPath === "none") return null;
      const match = /inset\(([-\d.]+)(%|px)/.exec(clipPath);
      return match ? Number(match[1]) : null;
    });
}

function styleValue(page: Page, selector: string, property: string) {
  return page
    .locator(selector)
    .first()
    .evaluate((element, name) => {
      return getComputedStyle(element).getPropertyValue(name);
    }, property);
}

function numericStyle(page: Page, selector: string, property: string) {
  return page
    .locator(selector)
    .first()
    .evaluate((element, name) => {
      return Number.parseFloat(getComputedStyle(element).getPropertyValue(name));
    }, property);
}

async function waitForDesktopBinding(page: Page) {
  await expect(page.locator("[data-home-experience]")).toHaveAttribute(
    "data-home-motion",
    "desktop",
  );
  // The first work mask only receives a clip-path from the scroll engine.
  await expect.poll(() => styleValue(page, ".home-project-art-mask", "clip-path")).not.toBe("none");
}

for (const locale of ["en", "fa"] as const) {
  test.describe(`Homepage scroll choreography / ${locale}`, () => {
    test.use({ viewport: { width: 1440, height: 900 } });

    test("scrubs artwork, progress, process fill, and footer with scroll and reverses", async ({
      page,
    }) => {
      await page.goto(`/${locale}`);
      await waitForDesktopBinding(page);
      await expect(page.locator("[data-home-experience]")).toHaveAttribute(
        "data-home-motion",
        "desktop",
      );

      const expectedBridges = await page.locator(".home-scene-bridge").evaluateAll((elements) => {
        return elements.map((element) => element.getAttribute("data-home-bridge"));
      });
      expect(expectedBridges).toEqual(bridgeOwners);

      expect(await matrixValue(page, ".home-scroll-progress", "a")).toBeCloseTo(0, 2);
      expect(await matrixValue(page, ".home-process-fill", "a")).toBeCloseTo(0, 2);
      expect(await matrixValue(page, ".home-layer-art", "a")).toBeCloseTo(0.97, 2);
      expect(await clipInset(page, ".home-project-art-mask")).toBeCloseTo(12, 1);
      expect(
        await matrixValue(
          page,
          "body > footer > [data-slot='container'] > div:first-child > *",
          "f",
        ),
      ).toBeCloseTo(-12, 1);

      const maximum = await page.evaluate(() => {
        return document.documentElement.scrollHeight - window.innerHeight;
      });
      await scrollTo(page, maximum);
      await expect.poll(() => page.evaluate(() => Math.round(window.scrollY))).toBe(maximum);

      await expect
        .poll(() => matrixValue(page, ".home-scroll-progress", "a"))
        .toBeGreaterThan(0.99);
      await expect.poll(() => matrixValue(page, ".home-process-fill", "a")).toBeGreaterThan(0.99);
      await expect.poll(() => clipInset(page, ".home-project-art-mask")).toBeLessThan(0.01);
      await expect.poll(() => matrixValue(page, ".home-layer-art", "a")).toBeGreaterThan(1.04);
      await expect
        .poll(() =>
          matrixValue(page, "body > footer > [data-slot='container'] > div:first-child > *", "f"),
        )
        .toBeGreaterThan(-0.5);
      await expect
        .poll(async () => {
          return page.locator("[data-chapter-link][aria-current]").getAttribute("href");
        })
        .toBe("#home-contact");

      await scrollTo(page, 0);
      await expect.poll(() => page.evaluate(() => Math.round(window.scrollY))).toBe(0);
      await expect.poll(() => matrixValue(page, ".home-scroll-progress", "a")).toBeLessThan(0.01);
      await expect.poll(() => matrixValue(page, ".home-process-fill", "a")).toBeLessThan(0.01);
      await expect.poll(() => matrixValue(page, ".home-layer-art", "a")).toBeLessThan(0.98);
      await expect.poll(() => clipInset(page, ".home-project-art-mask")).toBeCloseTo(12, 1);
      await expect
        .poll(() =>
          matrixValue(page, "body > footer > [data-slot='container'] > div:first-child > *", "f"),
        )
        .toBeLessThan(-11);
      await expect
        .poll(async () => {
          return page.locator("[data-chapter-link][aria-current]").getAttribute("href");
        })
        .toBe("#introduction");
    });

    test("bounded sticky scenes hold inside their chapter and release before the next", async ({
      page,
    }) => {
      await page.goto(`/${locale}`);
      await waitForDesktopBinding(page);

      const geometry = await page.evaluate(() => {
        const bounds = (selector: string) => {
          const rect = document.querySelector(selector)!.getBoundingClientRect();
          return { top: rect.top + window.scrollY, height: rect.height };
        };
        const rootFontSize =
          Number.parseFloat(getComputedStyle(document.documentElement).fontSize) || 16;
        const headerHeight = document.querySelector("header")?.getBoundingClientRect().height ?? 0;
        return {
          stickyTop: headerHeight + rootFontSize,
          aboutTop: bounds("#about").top,
          aboutHeight: bounds("#about").height,
          hero: bounds(".home-hero-scene"),
          about: bounds(".home-philosophy-scene"),
        };
      });

      for (const scene of [".home-hero-scene", ".home-philosophy-scene"]) {
        await expect(page.locator(scene)).toHaveAttribute("data-home-sticky", "true");
        expect(await styleValue(page, scene, "position")).toBe("sticky");
        await expect(page.locator(`${scene} + .home-scene-runway`)).toBeVisible();
      }

      expect(geometry.hero.top).toBeCloseTo(geometry.stickyTop, 0);
      expect(geometry.about.top).toBeGreaterThan(geometry.hero.top);

      // The philosophy scene reaches its sticky offset at the About snap point
      // while the hero scene has already been released by its bounded runway.
      const aboutSnap = geometry.aboutTop - 96;
      await scrollTo(page, aboutSnap);
      await expect.poll(() => page.evaluate(() => Math.round(window.scrollY))).toBe(aboutSnap);
      await expect
        .poll(() =>
          page.evaluate(() => {
            return document.querySelector(".home-philosophy-scene")!.getBoundingClientRect().top;
          }),
        )
        .toBeCloseTo(geometry.stickyTop, 1);
      expect(
        await page.evaluate(() => {
          return document.querySelector(".home-hero-scene")!.getBoundingClientRect().top;
        }),
      ).toBeLessThan(geometry.stickyTop - 100);

      // Once the chapter boundary passes, the philosophy scene is pushed away.
      await scrollTo(page, geometry.aboutTop + geometry.aboutHeight - 40);
      await expect
        .poll(() =>
          page.evaluate(() => {
            return document.querySelector(".home-philosophy-scene")!.getBoundingClientRect().top;
          }),
        )
        .toBeLessThan(geometry.stickyTop - 100);

      // Returning to the snap point restores the held position.
      await scrollTo(page, aboutSnap);
      await expect
        .poll(() =>
          page.evaluate(() => {
            return document.querySelector(".home-philosophy-scene")!.getBoundingClientRect().top;
          }),
        )
        .toBeCloseTo(geometry.stickyTop, 1);
    });

    test("coordinates scene seams, artwork masks, and process fill through scroll", async ({
      page,
    }) => {
      await page.goto(`/${locale}`);
      await waitForDesktopBinding(page);

      const geometry = await page.evaluate(() => {
        const top = (selector: string) => {
          const element = document.querySelector(selector)!;
          return element.getBoundingClientRect().top + window.scrollY;
        };
        const height = (selector: string) => {
          return document.querySelector(selector)!.getBoundingClientRect().height;
        };
        return {
          viewport: window.innerHeight,
          aboutTop: top("#about"),
          trackTop: top(".home-process-track"),
          trackHeight: height(".home-process-track"),
          articles: Array.from(document.querySelectorAll("article.home-project")).map(
            (element) => element.getBoundingClientRect().top + window.scrollY,
          ),
        };
      });

      const atmo = "#about > .home-scene-atmosphere";
      const bridge = "#about > .home-scene-bridge";

      // Mid-seam: incoming atmosphere and bridge share one scroll range.
      await scrollTo(page, geometry.aboutTop - geometry.viewport * 0.6);
      await expect.poll(() => numericStyle(page, bridge, "opacity")).toBeCloseTo(0.35, 2);
      await expect.poll(() => numericStyle(page, atmo, "opacity")).toBeCloseTo(0.37, 2);

      // Incoming seam resolves as the scene arrives at its snap position.
      const aboutSnap = geometry.aboutTop - 96;
      await scrollTo(page, aboutSnap);
      await expect.poll(() => numericStyle(page, bridge, "opacity")).toBeCloseTo(0, 2);
      await expect.poll(() => numericStyle(page, atmo, "opacity")).toBeCloseTo(0.62, 2);
      await expect
        .poll(() =>
          page.evaluate(() => {
            const element = document.querySelector(".home-hero-scene")!;
            return element.getBoundingClientRect().top;
          }),
        )
        .toBeLessThan(0);

      // Mask reveal on the first three work articles, desktop only.
      for (const index of [0, 1, 2]) {
        expect(
          await clipInset(
            page,
            `article.home-project:nth-child(${index + 1}) .home-project-art-mask`,
          ),
        ).toBeCloseTo(12, 1);
      }

      await scrollTo(page, geometry.articles[0]! - geometry.viewport * 0.4 + 20);
      await expect
        .poll(() => clipInset(page, "article.home-project:nth-child(1) .home-project-art-mask"))
        .toBeLessThan(0.01);
      await expect
        .poll(() => clipInset(page, "article.home-project:nth-child(2) .home-project-art-mask"))
        .toBeLessThan(0.01);
      await expect
        .poll(() => clipInset(page, "article.home-project:nth-child(3) .home-project-art-mask"))
        .toBeCloseTo(12, 1);

      await scrollTo(page, geometry.articles[2]! - geometry.viewport * 0.4 + 20);
      await expect
        .poll(() => clipInset(page, "article.home-project:nth-child(3) .home-project-art-mask"))
        .toBeLessThan(0.01);

      // Process fill advances with scroll, continues forward, and scrubs back.
      const trackStart = geometry.trackTop - geometry.viewport * 0.75;
      const trackEnd = geometry.trackTop + geometry.trackHeight - geometry.viewport * 0.35;
      const trackMid = (trackStart + trackEnd) / 2;
      await scrollTo(page, trackMid);
      await expect.poll(() => matrixValue(page, ".home-process-fill", "a")).toBeGreaterThan(0.2);
      const midFill = await matrixValue(page, ".home-process-fill", "a");
      expect(midFill).toBeLessThan(0.8);

      await scrollTo(page, trackEnd + 40);
      await expect.poll(() => matrixValue(page, ".home-process-fill", "a")).toBeGreaterThan(0.99);

      await scrollTo(page, trackMid);
      await expect.poll(() => matrixValue(page, ".home-process-fill", "a")).toBeCloseTo(midFill, 1);

      // Returning to the top closes every seam and mask again.
      await scrollTo(page, 0);
      await expect.poll(() => numericStyle(page, bridge, "opacity")).toBeCloseTo(0.7, 2);
      await expect.poll(() => numericStyle(page, atmo, "opacity")).toBeCloseTo(0.12, 2);
      for (const index of [0, 1, 2]) {
        await expect
          .poll(() =>
            clipInset(page, `article.home-project:nth-child(${index + 1}) .home-project-art-mask`),
          )
          .toBeCloseTo(12, 1);
      }
    });

    test("disables sticky scenes and artwork masks on short desktop viewports", async ({
      page,
    }) => {
      await page.setViewportSize({ width: 1440, height: 600 });
      await page.goto(`/${locale}`);
      await waitForDesktopBinding(page);

      await expect(page.locator("[data-home-sticky]")).toHaveCount(0);
      for (const scene of [".home-hero-scene", ".home-philosophy-scene"]) {
        expect(await styleValue(page, scene, "position")).toBe("relative");
      }
      await expect(page.locator(".home-scene-runway")).toHaveCount(2);
      expect(
        await page
          .locator(".home-scene-runway")
          .evaluateAll((elements) => elements.map((element) => getComputedStyle(element).display)),
      ).toEqual(["none", "none"]);
      expect(await styleValue(page, "html", "scroll-snap-type")).toBe("none");

      // Artwork remains scroll-revealed even without sticky holds.
      expect(
        await clipInset(page, "article.home-project:nth-child(1) .home-project-art-mask"),
      ).toBeCloseTo(12, 1);
      const maximum = await page.evaluate(() => {
        return document.documentElement.scrollHeight - window.innerHeight;
      });
      await scrollTo(page, maximum);
      await expect
        .poll(() => clipInset(page, "article.home-project:nth-child(1) .home-project-art-mask"))
        .toBeLessThan(0.01);
      await expect
        .poll(() =>
          matrixValue(page, "body > footer > [data-slot='container'] > div:first-child > *", "f"),
        )
        .toBeGreaterThan(-0.5);
    });
  });
}

test.describe("Homepage responsive motion fallbacks", () => {
  test("tablet uses horizontal process fill without sticky scenes or masks", async ({ page }) => {
    await page.setViewportSize({ width: 820, height: 1180 });
    await page.goto("/en");
    await expect(page.locator("[data-home-experience]")).toHaveAttribute(
      "data-home-motion",
      "tablet",
    );
    await expect.poll(() => styleValue(page, ".home-process-fill", "transform")).not.toBe("none");

    await expect(page.locator("[data-home-sticky]")).toHaveCount(0);
    for (const scene of [".home-hero-scene", ".home-philosophy-scene"]) {
      expect(await styleValue(page, scene, "position")).toBe("relative");
    }
    expect(
      await page
        .locator(".home-scene-runway")
        .evaluateAll((elements) => elements.map((element) => getComputedStyle(element).display)),
    ).toEqual(["none", "none"]);
    expect(await styleValue(page, "html", "scroll-snap-type")).toBe("none");
    for (const index of [0, 1, 2]) {
      expect(
        await styleValue(
          page,
          `article.home-project:nth-child(${index + 1}) .home-project-art-mask`,
          "clip-path",
        ),
      ).toBe("none");
    }
    expect(await styleValue(page, ".home-process-mobile-fill", "display")).toBe("none");
    expect(await matrixValue(page, ".home-process-fill", "a")).toBeCloseTo(0, 2);

    const geometry = await page.evaluate(() => {
      const track = document.querySelector(".home-process-track")!;
      const rect = track.getBoundingClientRect();
      return {
        viewport: window.innerHeight,
        top: rect.top + window.scrollY,
        height: rect.height,
      };
    });
    const mid = geometry.top + geometry.height / 2 - geometry.viewport * 0.55;
    await scrollTo(page, mid);
    await expect.poll(() => matrixValue(page, ".home-process-fill", "a")).toBeGreaterThan(0.1);
    expect(await matrixValue(page, ".home-process-fill", "a")).toBeLessThan(0.9);

    await scrollTo(page, 0);
    await expect.poll(() => matrixValue(page, ".home-process-fill", "a")).toBeLessThan(0.01);
  });

  test("mobile swaps to vertical process fill and never applies sticky or masks", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/en");
    await expect(page.locator("[data-home-experience]")).toHaveAttribute(
      "data-home-motion",
      "mobile",
    );
    await expect
      .poll(() => styleValue(page, ".home-process-mobile-fill", "transform"))
      .not.toBe("none");

    await expect(page.locator("[data-home-sticky]")).toHaveCount(0);
    for (const scene of [".home-hero-scene", ".home-philosophy-scene"]) {
      expect(await styleValue(page, scene, "position")).toBe("relative");
    }
    expect(
      await page
        .locator(".home-scene-runway")
        .evaluateAll((elements) => elements.map((element) => getComputedStyle(element).display)),
    ).toEqual(["none", "none"]);
    expect(await styleValue(page, "html", "scroll-snap-type")).toBe("none");
    for (const index of [0, 1, 2]) {
      expect(
        await styleValue(
          page,
          `article.home-project:nth-child(${index + 1}) .home-project-art-mask`,
          "clip-path",
        ),
      ).toBe("none");
    }
    expect(await styleValue(page, ".home-process-fill", "display")).toBe("none");
    expect(await styleValue(page, ".home-process-mobile-fill", "display")).toBe("block");
    expect(await matrixValue(page, ".home-process-mobile-fill", "d")).toBeCloseTo(0, 2);

    const geometry = await page.evaluate(() => {
      const track = document.querySelector(".home-process-track")!;
      const rect = track.getBoundingClientRect();
      return {
        viewport: window.innerHeight,
        top: rect.top + window.scrollY,
        height: rect.height,
      };
    });
    const mid = geometry.top + geometry.height / 2 - geometry.viewport * 0.55;
    await scrollTo(page, mid);
    await expect
      .poll(() => matrixValue(page, ".home-process-mobile-fill", "d"))
      .toBeGreaterThan(0.1);
    expect(await matrixValue(page, ".home-process-mobile-fill", "d")).toBeLessThan(0.9);

    await scrollTo(page, 0);
    await expect.poll(() => matrixValue(page, ".home-process-mobile-fill", "d")).toBeLessThan(0.01);
  });

  test("reduced motion disables scroll choreography and restores it when preference changes", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/en");
    await waitForDesktopBinding(page);
    await expect(page.locator(".home-hero-scene")).toHaveAttribute("data-home-sticky", "true");

    await page.emulateMedia({ reducedMotion: "reduce" });
    await expect
      .poll(() => page.locator("[data-home-experience]").getAttribute("data-home-motion"))
      .toBeNull();
    await expect(page.locator("[data-home-sticky]")).toHaveCount(0);
    for (const scene of [".home-hero-scene", ".home-philosophy-scene"]) {
      expect(await styleValue(page, scene, "position")).toBe("relative");
    }
    expect(
      await page
        .locator(".home-scene-runway")
        .evaluateAll((elements) => elements.map((element) => getComputedStyle(element).display)),
    ).toEqual(["none", "none"]);
    expect(await styleValue(page, "html", "scroll-snap-type")).toBe("none");
    expect(await styleValue(page, ".home-project-art-mask", "clip-path")).toBe("none");
    expect(await styleValue(page, ".home-hero-title > span", "transform")).toBe("none");
    expect(await styleValue(page, ".home-process-fill", "transform")).toBe("none");
    expect(await matrixValue(page, ".home-scroll-progress", "a")).toBeCloseTo(1, 4);
    expect(
      await page.locator("[data-home-experience]").evaluate((element) => {
        return element.getAnimations({ subtree: true }).length;
      }),
    ).toBe(0);

    await scrollTo(page, 2500);
    await expect.poll(() => styleValue(page, ".home-project-art-mask", "clip-path")).toBe("none");

    await page.emulateMedia({ reducedMotion: "no-preference" });
    await expect
      .poll(() => page.locator("[data-home-experience]").getAttribute("data-home-motion"))
      .toBe("desktop");
    await expect
      .poll(() => styleValue(page, ".home-project-art-mask", "clip-path"))
      .not.toBe("none");
    await expect(page.locator(".home-hero-scene")).toHaveAttribute("data-home-sticky", "true");
    expect(await styleValue(page, ".home-hero-scene", "position")).toBe("sticky");
    await expect(page.locator(".home-scene-runway").first()).toBeVisible();
  });
});

test("without JavaScript all homepage chapters stay visible and unclipped", async ({ browser }) => {
  const context = await browser.newContext({
    javaScriptEnabled: false,
    viewport: { width: 1440, height: 900 },
  });
  try {
    const page = await context.newPage();
    await page.goto("/en");
    await expect(page.locator("[data-home-chapter]")).toHaveCount(6);
    await expect(page.locator("[data-home-motion]")).toHaveCount(0);
    await expect(page.locator("[data-home-sticky]")).toHaveCount(0);
    await expect(page.locator("[data-chapter-link][aria-current]")).toHaveCount(0);

    for (const scene of [".home-hero-scene", ".home-philosophy-scene"]) {
      expect(await styleValue(page, scene, "position")).toBe("relative");
    }
    expect(
      await page
        .locator(".home-scene-runway")
        .evaluateAll((elements) => elements.map((element) => getComputedStyle(element).display)),
    ).toEqual(["none", "none"]);
    expect(await styleValue(page, ".home-project-art-mask", "clip-path")).toBe("none");

    await expect(page.locator("#about h2")).toBeVisible();
    await expect(page.locator(".home-layer-art")).toBeVisible();
    await expect(page.locator(".home-service-content h3").first()).toBeVisible();
    await expect(page.locator(".home-project-meta h3 a").first()).toBeVisible();
    await expect(page.locator("#workflow h3").first()).toBeVisible();
    await expect(page.locator("#home-contact h2")).toBeVisible();
  } finally {
    await context.close();
  }
});
