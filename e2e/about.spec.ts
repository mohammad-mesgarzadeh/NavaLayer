import { expect, test, type Page } from "@playwright/test";

const EN_INTRO_TITLES = ["Who I am", "What I do", "My approach", "What I focus on"];
const FA_INTRO_TITLES = ["من کیستم", "چه کاری انجام می‌دهم", "رویکرد من", "تمرکز من"];

const EN_SKILL_TITLES = [
  "UI/UX Design",
  "Frontend Development",
  "Backend Development",
  "Creative Development",
  "Software Engineering",
];
const FA_SKILL_TITLES = [
  "طراحی UI/UX",
  "توسعه فرانت‌اند",
  "توسعه بک‌اند",
  "توسعه خلاقانه",
  "مهندسی نرم‌افزار",
];

const EN_PRINCIPLE_TITLES = [
  "Clarity first",
  "Craft in the details",
  "Maintainable by design",
  "Fast and focused",
  "Accessible by default",
  "Bilingual and direction-aware",
];
const FA_PRINCIPLE_TITLES = [
  "شفافیت در اولویت",
  "دقت در جزئیات",
  "ماندگاری در ساختار",
  "سرعت و تمرکز",
  "دسترس‌پذیری پیش‌فرض",
  "دوزبانه و جهت‌آگاه",
];

const EN_TOOL_TITLES = ["Design", "Frontend", "Interaction", "Quality", "Backend"];
const FA_TOOL_TITLES = ["طراحی", "فرانت‌اند", "تعامل", "کیفیت", "بک‌اند"];

function cssTimeToMilliseconds(value: string): number {
  const numeric = Number.parseFloat(value);
  return value.trim().endsWith("ms") ? numeric : numeric * 1000;
}

async function getSectionTop(page: Page, selector: string): Promise<number | null> {
  return page.locator(selector).evaluate((element) => {
    const rect = element.getBoundingClientRect();
    return rect.top + window.scrollY;
  });
}

test.describe("About page", () => {
  test("renders the complete English About page with every section in order", async ({ page }) => {
    const response = await page.goto("/en/about");
    expect(response?.status()).toBe(200);

    await expect(page.locator("html")).toHaveAttribute("lang", "en");
    await expect(page.locator("html")).toHaveAttribute("dir", "ltr");

    const heading = page.getByRole("heading", { level: 1 });
    await expect(heading).toHaveCount(1);
    await expect(heading).toContainText("Design with intent.");
    await expect(heading).toContainText("Build with care.");
    await expect(heading).toContainText(
      "A bilingual creative practice where design thinking meets engineering discipline.",
    );

    const hero = page.locator("#about-hero");
    await expect(hero.getByText("About NavaLayer", { exact: true })).toBeVisible();
    await expect(hero.getByRole("link", { name: "Start a conversation" })).toHaveAttribute(
      "href",
      "/en/contact",
    );
    await expect(hero.getByRole("link", { name: "Meet the practice" })).toHaveAttribute(
      "href",
      "#about-intro",
    );
    await expect(
      hero.getByRole("img", {
        name: "Abstract layered identity card representing NavaLayer's practice placeholder.",
      }),
    ).toBeVisible();
    await expect(
      hero.getByText(
        /Editable placeholder: name, portrait, biography, experience history, and personal credentials/,
      ),
    ).toBeVisible();

    const sequence = [
      "#about-hero",
      "#about-intro",
      "#about-skills",
      "#about-principles",
      "#about-tools",
      "#contact-cta-title",
    ];
    const tops = await Promise.all(sequence.map((selector) => getSectionTop(page, selector)));
    expect(tops.every((top): top is number => top !== null)).toBe(true);
    for (let index = 1; index < tops.length; index += 1) {
      expect(tops[index] as number).toBeGreaterThan(tops[index - 1] as number);
    }

    const intro = page.locator("#about-intro");
    await expect(
      intro.getByRole("heading", { name: "A practice built across layers." }),
    ).toBeVisible();
    const introCards = intro.locator("article");
    await expect(introCards).toHaveCount(4);
    expect((await introCards.locator("h3").allTextContents()).map((title) => title.trim())).toEqual(
      EN_INTRO_TITLES,
    );
    await expect(
      intro.getByText(
        /Editable placeholder: replace these notes with a confirmed first-person biography/,
      ),
    ).toBeVisible();

    const skills = page.locator("#about-skills");
    await expect(
      skills.getByRole("heading", { name: "Capabilities across the product." }),
    ).toBeVisible();
    const skillCards = skills.locator("article");
    await expect(skillCards).toHaveCount(5);
    expect((await skillCards.locator("h3").allTextContents()).map((title) => title.trim())).toEqual(
      EN_SKILL_TITLES,
    );
    await expect(
      skills.getByText(/No percentage ratings or years of experience are shown/),
    ).toBeVisible();
    await expect(skills).not.toContainText(/\d+\s*%/);

    const principles = page.locator("#about-principles");
    await expect(
      principles.getByRole("heading", { name: "How decisions are made." }),
    ).toBeVisible();
    const principleCards = principles.locator("article");
    await expect(principleCards).toHaveCount(6);
    expect(
      (await principleCards.locator("h3").allTextContents()).map((title) => title.trim()),
    ).toEqual(EN_PRINCIPLE_TITLES);

    const tools = page.locator("#about-tools");
    await expect(
      tools.getByRole("heading", { name: "A stack limited to what is confirmed." }),
    ).toBeVisible();
    const toolCards = tools.locator("article");
    await expect(toolCards).toHaveCount(5);
    expect((await toolCards.locator("h3").allTextContents()).map((title) => title.trim())).toEqual(
      EN_TOOL_TITLES,
    );

    const frontendStack = toolCards.nth(1);
    for (const item of ["React", "Next.js", "TypeScript", "Tailwind CSS"]) {
      await expect(frontendStack.getByText(item, { exact: true })).toBeVisible();
    }
    const designStack = toolCards.nth(0);
    for (const item of ["Figma", "Design Tokens"]) {
      await expect(designStack.getByText(item, { exact: true })).toBeVisible();
    }
    const interactionStack = toolCards.nth(2);
    for (const item of ["Motion", "CSS logical properties"]) {
      await expect(interactionStack.getByText(item, { exact: true })).toBeVisible();
    }
    const qualityStack = toolCards.nth(3);
    for (const item of ["Zod", "Playwright", "ESLint"]) {
      await expect(qualityStack.getByText(item, { exact: true })).toBeVisible();
    }
    const backendStack = toolCards.nth(4);
    await expect(backendStack.locator("li")).toHaveCount(0);
    await expect(backendStack.getByRole("note")).toHaveText(
      "Editable placeholder: backend tools and platforms are not confirmed yet.",
    );
    await expect(
      tools.getByText(/no additional tools, platforms, or backend technologies are claimed/),
    ).toBeVisible();

    const contactCta = page.locator("section[aria-labelledby='contact-cta-title']");
    await expect(page.locator("#contact-cta-title")).toContainText(
      "Have a project in mind? Let's shape the next layer.",
    );
    await expect(contactCta.getByText("05", { exact: true })).toBeVisible();
    await expect(contactCta.getByRole("link", { name: "Start a project" })).toHaveAttribute(
      "href",
      "/en/contact",
    );
    await expect(contactCta.getByRole("link", { name: "See services" })).toHaveAttribute(
      "href",
      "/en/services",
    );
  });

  test("renders the Persian About page in RTL with localized content and mirrored layout", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1440, height: 1000 });
    const response = await page.goto("/fa/about");
    expect(response?.status()).toBe(200);

    await expect(page.locator("html")).toHaveAttribute("lang", "fa");
    await expect(page.locator("html")).toHaveAttribute("dir", "rtl");

    const heading = page.getByRole("heading", { level: 1 });
    await expect(heading).toHaveCount(1);
    await expect(heading).toContainText("طراحی با قصد.");
    await expect(heading).toContainText("ساخت با دقت.");
    await expect(heading).toContainText(
      "یک تمرین خلاقانه دوزبانه که در آن اندیشه طراحی به نظم مهندسی می‌رسد.",
    );

    const hero = page.locator("#about-hero");
    await expect(hero.getByText("درباره NavaLayer", { exact: true })).toBeVisible();
    await expect(hero.getByRole("link", { name: "شروع گفتگو" })).toHaveAttribute(
      "href",
      "/fa/contact",
    );
    await expect(hero.getByRole("link", { name: "آشنایی با رویکرد" })).toHaveAttribute(
      "href",
      "#about-intro",
    );
    await expect(
      hero.getByRole("img", {
        name: "کارت هویت لایه‌ای انتزاعی برای جای‌نگهدار پروفایل NavaLayer.",
      }),
    ).toBeVisible();
    await expect(hero.getByText(/جای‌نگهدار قابل ویرایش: نام، تصویر، بیوگرافی/)).toBeVisible();

    const introCards = page.locator("#about-intro article");
    await expect(introCards).toHaveCount(4);
    expect((await introCards.locator("h3").allTextContents()).map((title) => title.trim())).toEqual(
      FA_INTRO_TITLES,
    );

    const skillCards = page.locator("#about-skills article");
    await expect(skillCards).toHaveCount(5);
    expect((await skillCards.locator("h3").allTextContents()).map((title) => title.trim())).toEqual(
      FA_SKILL_TITLES,
    );
    await expect(page.locator("#about-skills")).not.toContainText(/\d+\s*[%٪]/);

    const principleCards = page.locator("#about-principles article");
    await expect(principleCards).toHaveCount(6);
    expect(
      (await principleCards.locator("h3").allTextContents()).map((title) => title.trim()),
    ).toEqual(FA_PRINCIPLE_TITLES);

    const toolCards = page.locator("#about-tools article");
    await expect(toolCards).toHaveCount(5);
    expect((await toolCards.locator("h3").allTextContents()).map((title) => title.trim())).toEqual(
      FA_TOOL_TITLES,
    );
    await expect(toolCards.nth(4).getByRole("note")).toHaveText(
      "جای‌نگهدار قابل ویرایش: ابزارها و پلتفرم‌های بک‌اند هنوز تأیید نشده‌اند.",
    );

    const contactCta = page.locator("section[aria-labelledby='contact-cta-title']");
    await expect(page.locator("#contact-cta-title")).toContainText(
      "پروژه‌ای در ذهن دارید؟ لایه بعدی را با هم بسازیم.",
    );
    await expect(contactCta.getByRole("link", { name: "شروع پروژه" })).toHaveAttribute(
      "href",
      "/fa/contact",
    );
    await expect(contactCta.getByRole("link", { name: "مشاهده خدمات" })).toHaveAttribute(
      "href",
      "/fa/services",
    );

    const columns = await page.evaluate(() => {
      const title = document.querySelector("#about-hero h1")?.getBoundingClientRect();
      const visual = document.querySelector("#about-hero figure")?.getBoundingClientRect();
      return title && visual ? { titleLeft: title.left, visualLeft: visual.left } : null;
    });
    expect(columns).not.toBeNull();
    expect(columns!.titleLeft).toBeGreaterThan(columns!.visualLeft);
  });

  test("navigates between About, Contact, Services, and the About anchors", async ({ page }) => {
    await page.goto("/en/about");

    const primaryNav = page.getByRole("navigation", { name: "Primary navigation" });
    await expect(primaryNav.getByRole("link", { name: "About" })).toHaveAttribute(
      "aria-current",
      "page",
    );

    await primaryNav.getByRole("link", { name: "Contact" }).click();
    await expect(page).toHaveURL(/\/en\/contact$/);
    await expect(page.getByRole("heading", { level: 1 })).toContainText("Have a Project in Mind?");
    await expect(primaryNav.getByRole("link", { name: "Contact" })).toHaveAttribute(
      "aria-current",
      "page",
    );

    await page.goto("/en/about");
    await page.locator("#about-hero").getByRole("link", { name: "Start a conversation" }).click();
    await expect(page).toHaveURL(/\/en\/contact$/);

    await page.goto("/en/about");
    await page
      .locator("section[aria-labelledby='contact-cta-title']")
      .getByRole("link", { name: "Start a project" })
      .click();
    await expect(page).toHaveURL(/\/en\/contact$/);

    await page.goto("/en/about");
    await page
      .locator("section[aria-labelledby='contact-cta-title']")
      .getByRole("link", { name: "See services" })
      .click();
    await expect(page).toHaveURL(/\/en\/services$/);

    await page.goto("/en/about");
    await page.locator("#about-hero").getByRole("link", { name: "Meet the practice" }).click();
    await expect(page).toHaveURL(/\/en\/about#about-intro$/);
    await expect(page.locator("#about-intro")).toBeInViewport();

    await page.goto("/fa/about");
    const faNav = page.getByRole("navigation", { name: "پیمایش اصلی" });
    await faNav.getByRole("link", { name: "تماس" }).click();
    await expect(page).toHaveURL(/\/fa\/contact$/);
    await expect(page.getByRole("heading", { level: 1 })).toContainText(
      "برای شروع یک پروژه آماده‌ای؟",
    );
  });

  test("publishes localized About metadata with canonical, hreflang, and Open Graph tags", async ({
    page,
  }) => {
    await page.goto("/en/about");

    await expect(page).toHaveTitle("About — NavaLayer");
    await expect(page.locator('meta[name="description"]')).toHaveAttribute(
      "content",
      "The approach, working principles, and capabilities behind NavaLayer — where design thinking meets engineering discipline.",
    );
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
      "href",
      "https://your-domain.example/en/about",
    );
    await expect(page.locator('link[rel="alternate"][hreflang="en"]')).toHaveAttribute(
      "href",
      "https://your-domain.example/en/about",
    );
    await expect(page.locator('link[rel="alternate"][hreflang="fa"]')).toHaveAttribute(
      "href",
      "https://your-domain.example/fa/about",
    );
    await expect(page.locator('link[rel="alternate"][hreflang="x-default"]')).toHaveAttribute(
      "href",
      "https://your-domain.example/en/about",
    );
    await expect(page.locator('meta[property="og:title"]')).toHaveAttribute(
      "content",
      "About — NavaLayer",
    );
    await expect(page.locator('meta[property="og:url"]')).toHaveAttribute(
      "content",
      "https://your-domain.example/en/about",
    );
    await expect(page.locator('meta[property="og:locale"]')).toHaveAttribute("content", "en_US");

    await page.goto("/fa/about");

    await expect(page).toHaveTitle("درباره — NavaLayer");
    await expect(page.locator('meta[name="description"]')).toHaveAttribute(
      "content",
      "رویکرد، اصول کاری و توانمندی‌های NavaLayer — جایی که اندیشه طراحی به نظم مهندسی می‌رسد.",
    );
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
      "href",
      "https://your-domain.example/fa/about",
    );
    await expect(page.locator('link[rel="alternate"][hreflang="en"]')).toHaveAttribute(
      "href",
      "https://your-domain.example/en/about",
    );
    await expect(page.locator('link[rel="alternate"][hreflang="fa"]')).toHaveAttribute(
      "href",
      "https://your-domain.example/fa/about",
    );
    await expect(page.locator('meta[property="og:title"]')).toHaveAttribute(
      "content",
      "درباره — NavaLayer",
    );
    await expect(page.locator('meta[property="og:url"]')).toHaveAttribute(
      "content",
      "https://your-domain.example/fa/about",
    );
    await expect(page.locator('meta[property="og:locale"]')).toHaveAttribute("content", "fa_IR");
  });

  test("keeps all About sections readable without JavaScript", async ({ browser }) => {
    const context = await browser.newContext({
      javaScriptEnabled: false,
      viewport: { width: 1440, height: 1000 },
    });
    const page = await context.newPage();

    await page.goto("/en/about");
    await expect(page.getByRole("heading", { level: 1 })).toContainText("Design with intent.");
    await expect(page.locator("#about-intro article")).toHaveCount(4);
    await expect(page.locator("#about-skills article")).toHaveCount(5);
    await expect(page.locator("#about-principles article")).toHaveCount(6);
    await expect(page.locator("#about-tools article")).toHaveCount(5);
    await expect(page.locator("#contact-cta-title")).toBeVisible();

    const revealOpacity = await page
      .locator("#about-intro h3")
      .first()
      .evaluate((element) => {
        const wrapper = element.closest("[data-reveal]") ?? element;
        return getComputedStyle(wrapper).opacity;
      });
    expect(revealOpacity).toBe("1");

    await page.goto("/fa/about");
    await expect(page.locator("html")).toHaveAttribute("dir", "rtl");
    await expect(page.getByRole("heading", { level: 1 })).toContainText("طراحی با قصد.");
    await expect(page.locator("#about-intro article")).toHaveCount(4);
    await expect(page.locator("#about-tools article")).toHaveCount(5);
    await expect(page.locator("#contact-cta-title")).toBeVisible();

    await context.close();
  });

  test("shows About content immediately and respects reduced motion", async ({ browser }) => {
    const context = await browser.newContext({
      reducedMotion: "reduce",
      viewport: { width: 1440, height: 1000 },
    });
    const page = await context.newPage();
    await page.goto("/en/about");

    const heading = page.locator("#about-hero h1");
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

    const orbit = page.locator("#about-hero .animate-orbit");
    await expect(orbit).toHaveCount(1);
    expect(await orbit.evaluate((element) => getComputedStyle(element).animationName)).toBe("none");

    await page.locator("#about-hero").getByRole("link", { name: "Start a conversation" }).click();
    await expect(page).toHaveURL(/\/en\/contact$/);

    await context.close();
  });

  test("keeps About layouts contained, mirrored, and touch-friendly across locales and viewports", async ({
    page,
  }) => {
    const viewports = [
      { width: 1440, height: 1000 },
      { width: 820, height: 1100 },
      { width: 390, height: 844 },
    ];
    const locales = [
      { locale: "en", direction: "ltr" },
      { locale: "fa", direction: "rtl" },
    ] as const;

    for (const entry of locales) {
      for (const viewport of viewports) {
        const label = `/${entry.locale}/about @ ${viewport.width}px`;
        await page.setViewportSize(viewport);
        await page.goto(`/${entry.locale}/about`);
        await expect(page.locator("html")).toHaveAttribute("dir", entry.direction);

        const overflow = await page.evaluate(
          () => document.documentElement.scrollWidth - window.innerWidth,
        );
        expect(overflow, label).toBeLessThanOrEqual(1);

        const containmentProblems = await page.evaluate(() => {
          const selectors = [
            "#about-hero [role='img']",
            "#about-intro article",
            "#about-skills article",
            "#about-principles article",
            "#about-tools article",
            "section[aria-labelledby='contact-cta-title']",
          ];
          const problems: string[] = [];
          for (const selector of selectors) {
            const elements = Array.from(document.querySelectorAll(selector));
            if (elements.length === 0) {
              problems.push(`missing ${selector}`);
              continue;
            }
            for (const element of elements) {
              const rect = element.getBoundingClientRect();
              if (rect.width > 0 && (rect.left < -1 || rect.right > window.innerWidth + 1)) {
                problems.push(`${selector}: ${Math.round(rect.left)}..${Math.round(rect.right)}`);
              }
            }
          }
          return problems;
        });
        expect(containmentProblems, label).toEqual([]);

        if (viewport.width === 1440) {
          const columns = await page.evaluate(() => {
            const title = document.querySelector("#about-hero h1")?.getBoundingClientRect();
            const visual = document.querySelector("#about-hero figure")?.getBoundingClientRect();
            return title && visual ? { titleLeft: title.left, visualLeft: visual.left } : null;
          });
          expect(columns, label).not.toBeNull();
          if (entry.direction === "ltr") {
            expect(columns!.titleLeft, label).toBeLessThan(columns!.visualLeft);
          } else {
            expect(columns!.titleLeft, label).toBeGreaterThan(columns!.visualLeft);
          }
        }

        if (viewport.width === 390) {
          const touchSelectors = [
            "#about-hero a",
            "section[aria-labelledby='contact-cta-title'] a",
          ];
          for (const selector of touchSelectors) {
            const targets = await page.locator(selector).evaluateAll((elements) =>
              elements.map((element) => ({
                height: element.getBoundingClientRect().height,
                label: element.textContent?.trim().slice(0, 40) ?? "",
              })),
            );
            expect(targets.length, `${label} ${selector}`).toBeGreaterThan(0);
            for (const target of targets) {
              expect(target.height, `${label} ${selector} ${target.label}`).toBeGreaterThanOrEqual(
                44,
              );
            }
          }
        }
      }
    }
  });

  test("exposes accessible About headings, notes, and unique landmarks", async ({ page }) => {
    await page.goto("/en/about");

    await expect(page.getByRole("heading", { level: 1 })).toHaveCount(1);
    await expect(page.getByRole("note").first()).toBeVisible();
    await expect(
      page.getByRole("img", {
        name: "Abstract layered identity card representing NavaLayer's practice placeholder.",
      }),
    ).toBeVisible();

    const duplicateIds = await page.evaluate(() => {
      const ids = Array.from(document.querySelectorAll("[id]")).map((element) => element.id);
      return ids.filter((id, index) => ids.indexOf(id) !== index);
    });
    expect(duplicateIds).toEqual([]);

    const headingLevels = await page
      .locator("h1, h2, h3, h4")
      .evaluateAll((elements) => elements.map((element) => Number(element.tagName.slice(1))));
    expect(headingLevels[0]).toBe(1);
    for (let index = 1; index < headingLevels.length; index += 1) {
      const current = headingLevels[index];
      const previous = headingLevels[index - 1];
      expect(current).toBeDefined();
      expect(previous).toBeDefined();
      if (current !== undefined && previous !== undefined) {
        expect(current - previous).toBeLessThanOrEqual(1);
      }
    }

    for (const selector of ["#about-intro", "#about-skills", "#about-principles", "#about-tools"]) {
      await expect(page.locator(`${selector} h2`).first()).toBeVisible();
      await expect(page.locator(`${selector} h3`).first()).toBeVisible();
    }
    await expect(page.locator("#about-hero h1")).toBeVisible();
  });
});
