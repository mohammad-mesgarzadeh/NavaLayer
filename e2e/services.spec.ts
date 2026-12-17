import { expect, test, type Page } from "@playwright/test";

const SERVICES = [
  { id: "web-design", en: "Web Design", fa: "طراحی وب" },
  { id: "ui-ux-design", en: "UI/UX Design", fa: "طراحی UI/UX" },
  { id: "frontend-development", en: "Frontend Development", fa: "توسعه فرانت‌اند" },
  { id: "backend-development", en: "Backend Development", fa: "توسعه بک‌اند" },
  { id: "software-engineering", en: "Software Engineering", fa: "مهندسی نرم‌افزار" },
] as const;

const EN_PROCESS_TITLES = [
  "Discovery",
  "Strategy & Planning",
  "UI/UX Design",
  "Development",
  "Testing & Optimization",
  "Delivery",
];

const FA_PROCESS_TITLES = [
  "شناخت",
  "استراتژی و برنامه‌ریزی",
  "طراحی UI/UX",
  "توسعه",
  "آزمون و بهینه‌سازی",
  "تحویل",
];

const EN_FAQ_QUESTIONS = [
  "How does a project usually begin?",
  "Can a project focus on just one service?",
  "Are layouts designed for mobile and tablet too?",
  "Do you work in both English and Persian?",
  "How is feedback handled?",
  "When is backend development needed?",
  "What does delivery look like?",
];

const FA_FAQ_QUESTIONS = [
  "یک پروژه معمولاً چگونه شروع می‌شود؟",
  "آیا پروژه می‌تواند فقط روی یک خدمت تمرکز کند؟",
  "آیا چیدمان‌ها برای موبایل و تبلت هم طراحی می‌شوند؟",
  "آیا به هر دو زبان انگلیسی و فارسی کار می‌کنید؟",
  "بازخوردها چگونه بررسی می‌شوند؟",
  "توسعه بک‌اند چه زمانی لازم است؟",
  "تحویل پروژه چگونه است؟",
];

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

test.describe("Services page", () => {
  test("renders the complete English services page with every section in order", async ({
    page,
  }) => {
    const response = await page.goto("/en/services");
    expect(response?.status()).toBe(200);

    await expect(page.locator("html")).toHaveAttribute("lang", "en");
    await expect(page.locator("html")).toHaveAttribute("dir", "ltr");

    const heading = page.getByRole("heading", { level: 1 });
    await expect(heading).toHaveCount(1);
    await expect(heading).toContainText("Digital experiences.");
    await expect(heading).toContainText("Designed with purpose.");
    await expect(heading).toContainText("Services that connect design and engineering.");

    const hero = page.locator("#services-hero");
    await expect(hero.getByText("Capabilities", { exact: true })).toBeVisible();
    await expect(
      hero.getByText(
        "Choose a single discipline or combine them into an end-to-end engagement. Every service is shaped around the goals of the project.",
      ),
    ).toBeVisible();
    await expect(hero.getByRole("link", { name: "Start a project" })).toHaveAttribute(
      "href",
      "/en/contact",
    );
    await expect(hero.getByRole("link", { name: "Explore services" })).toHaveAttribute(
      "href",
      "#services-overview",
    );
    await expect(
      hero.getByRole("img", {
        name: "Abstract layered diagram representing NavaLayer's design and engineering services.",
      }),
    ).toBeVisible();
    await expect(
      hero.getByText("An abstract view of capabilities that work as one system."),
    ).toBeVisible();

    const sequence = [
      "#services-hero",
      "#services-overview",
      "#services-details",
      "#services-process",
      "#services-stack",
      "#services-faq",
      "#contact-cta-title",
    ];
    const tops = await Promise.all(sequence.map((selector) => getSectionTop(page, selector)));
    expect(tops.every((top): top is number => top !== null)).toBe(true);
    for (let index = 1; index < tops.length; index += 1) {
      expect(tops[index] as number).toBeGreaterThan(tops[index - 1] as number);
    }

    await expect(page.locator("#services-overview-title")).toHaveText(
      "Choose one discipline, or connect the full system.",
    );
    const overviewCards = page.locator("#services-overview article");
    await expect(overviewCards).toHaveCount(5);
    expect(
      (await overviewCards.locator("h3").allTextContents()).map((title) => title.trim()),
    ).toEqual(SERVICES.map((service) => service.en));
    for (const service of SERVICES) {
      const link = page.locator(`#services-overview a[href="#service-${service.id}"]`);
      await expect(link).toBeVisible();
      await expect(link).toHaveAttribute("aria-label", `Explore service: ${service.en}`);
    }

    await expect(page.locator("#services-details-title")).toHaveText(
      "A closer look at each capability.",
    );
    const detailIds = await page
      .locator("#services-details section")
      .evaluateAll((sections) => sections.map((section) => section.id));
    expect(detailIds).toEqual(SERVICES.map((service) => `service-${service.id}`));

    for (const service of SERVICES) {
      const detail = page.locator(`#service-${service.id}`);
      await expect(detail.getByRole("heading", { level: 3, name: service.en })).toBeVisible();
      await expect(detail.getByRole("heading", { name: "Problems addressed" })).toBeVisible();
      await expect(detail.getByRole("heading", { name: "Scope of work" })).toBeVisible();
      await expect(detail.getByRole("heading", { name: "What's included" })).toBeVisible();
      await expect(detail.getByRole("link", { name: "Discuss this service" })).toHaveAttribute(
        "href",
        "/en/contact",
      );
    }

    const webDesign = page.locator("#service-web-design");
    await expect(
      webDesign.getByText(
        "A website that feels outdated or disconnected from the quality of the work behind it.",
      ),
    ).toBeVisible();
    await expect(webDesign.getByText("Visual direction and page-level composition")).toBeVisible();
    await expect(webDesign.getByText("Art direction & visual language")).toBeVisible();
    await expect(webDesign.getByText("Figma", { exact: true })).toBeVisible();
    await expect(webDesign.getByText("Design Tokens", { exact: true })).toBeVisible();
    await expect(
      page.locator("#services-details").getByRole("heading", { name: "Relevant technologies" }),
    ).toHaveCount(4);

    const backend = page.locator("#service-backend-development");
    await expect(backend.getByRole("heading", { name: "Relevant technologies" })).toHaveCount(0);
    await expect(backend.locator("ul")).toHaveCount(3);

    await expect(page.locator("#services-process-title")).toHaveText(
      "A clear path from discovery to delivery.",
    );
    const processList = page.getByRole("list", { name: "Project process stages" });
    const processItems = processList.locator(":scope > li");
    await expect(processItems).toHaveCount(6);
    expect(
      (await processItems.locator("h3").allTextContents()).map((title) => title.trim()),
    ).toEqual(EN_PROCESS_TITLES);

    await expect(page.locator("#services-stack-title")).toHaveText(
      "Tools chosen for the job, not for show.",
    );
    const stackCards = page.locator("#services-stack article");
    await expect(stackCards).toHaveCount(3);
    expect((await stackCards.locator("h3").allTextContents()).map((title) => title.trim())).toEqual(
      ["Frontend", "Design", "Backend"],
    );

    const frontendStack = stackCards.nth(0);
    await expect(frontendStack.locator("li")).toHaveCount(4);
    for (const item of ["React", "Next.js", "TypeScript", "Tailwind CSS"]) {
      await expect(frontendStack.getByText(item, { exact: true })).toBeVisible();
    }
    const designStack = stackCards.nth(1);
    await expect(designStack.locator("li")).toHaveCount(2);
    for (const item of ["Figma", "UI/UX Design"]) {
      await expect(designStack.getByText(item, { exact: true })).toBeVisible();
    }
    const backendStack = stackCards.nth(2);
    await expect(backendStack.locator("li")).toHaveCount(0);
    await expect(backendStack.getByRole("note")).toHaveText(
      "To be finalized based on project requirements.",
    );
    await expect(
      page.locator("#services-stack").getByText(/Not every technology is used in every project/),
    ).toBeVisible();

    await expect(page.locator("#services-faq-title")).toHaveText(
      "Questions worth asking before we start.",
    );
    const faqDetails = page.locator("#services-faq details");
    await expect(faqDetails).toHaveCount(EN_FAQ_QUESTIONS.length);
    await expect
      .poll(() => faqDetails.evaluateAll((items) => items.map((item) => item.hasAttribute("open"))))
      .toEqual(EN_FAQ_QUESTIONS.map(() => false));
    for (const question of EN_FAQ_QUESTIONS) {
      await expect(
        page.locator("#services-faq").getByRole("button", { name: question }),
      ).toBeVisible();
    }
    await expect(
      page.getByText(
        "It starts with a discovery conversation about your goals, audience, content, and constraints.",
      ),
    ).toBeHidden();

    const contactCta = page.locator("section[aria-labelledby='contact-cta-title']");
    await expect(page.locator("#contact-cta-title")).toContainText(
      "Have a project in mind? Let's shape the next layer.",
    );
    await expect(contactCta.getByText("06", { exact: true })).toBeVisible();
    await expect(contactCta.getByRole("link", { name: "Start a project" })).toHaveAttribute(
      "href",
      "/en/contact",
    );
    await expect(contactCta.getByRole("link", { name: "See services" })).toHaveCount(0);
  });

  test("renders the Persian services page in RTL with localized content and mirrored layout", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1440, height: 1000 });
    const response = await page.goto("/fa/services");
    expect(response?.status()).toBe(200);

    await expect(page.locator("html")).toHaveAttribute("lang", "fa");
    await expect(page.locator("html")).toHaveAttribute("dir", "rtl");

    const heading = page.getByRole("heading", { level: 1 });
    await expect(heading).toHaveCount(1);
    await expect(heading).toContainText("تجربه‌های دیجیتال،");
    await expect(heading).toContainText("با طراحی هدفمند.");
    await expect(heading).toContainText("خدماتی که طراحی و مهندسی را به هم وصل می‌کنند.");

    const hero = page.locator("#services-hero");
    await expect(hero.getByText("توانمندی‌ها", { exact: true })).toBeVisible();
    await expect(hero.getByRole("link", { name: "شروع پروژه" })).toHaveAttribute(
      "href",
      "/fa/contact",
    );
    await expect(hero.getByRole("link", { name: "مرور خدمات" })).toHaveAttribute(
      "href",
      "#services-overview",
    );
    await expect(
      hero.getByRole("img", {
        name: "نمودار انتزاعی لایه‌ای از خدمات طراحی و مهندسی NavaLayer.",
      }),
    ).toBeVisible();
    await expect(
      hero.getByText("نمایی انتزاعی از توانمندی‌هایی که مانند یک سیستم واحد کار می‌کنند."),
    ).toBeVisible();
    await expect(hero.getByText("جهت‌گیری", { exact: true })).toBeVisible();

    await expect(page.locator("#services-overview-title")).toHaveText(
      "یک تخصص را انتخاب کنید، یا کل سیستم را به هم وصل کنید.",
    );
    await expect(page.locator("#services-overview article")).toHaveCount(5);
    expect(
      (await page.locator("#services-overview article h3").allTextContents()).map((title) =>
        title.trim(),
      ),
    ).toEqual(SERVICES.map((service) => service.fa));

    const detailIds = await page
      .locator("#services-details section")
      .evaluateAll((sections) => sections.map((section) => section.id));
    expect(detailIds).toEqual(SERVICES.map((service) => `service-${service.id}`));
    for (const service of SERVICES) {
      const detail = page.locator(`#service-${service.id}`);
      await expect(detail.getByRole("heading", { level: 3, name: service.fa })).toBeVisible();
      await expect(detail.getByRole("heading", { name: "مسائل مورد هدف" })).toBeVisible();
      await expect(detail.getByRole("heading", { name: "دامنه کار" })).toBeVisible();
      await expect(detail.getByRole("heading", { name: "آنچه دریافت می‌کنید" })).toBeVisible();
      await expect(detail.getByRole("link", { name: "گفتگو درباره این خدمت" })).toHaveAttribute(
        "href",
        "/fa/contact",
      );
    }

    await expect(page.locator("#services-process-title")).toHaveText(
      "مسیری روشن از شناخت تا تحویل.",
    );
    const processItems = page.locator("#services-process ol > li");
    await expect(processItems).toHaveCount(6);
    expect(
      (await processItems.locator("h3").allTextContents()).map((title) => title.trim()),
    ).toEqual(FA_PROCESS_TITLES);

    const stackCards = page.locator("#services-stack article");
    await expect(stackCards).toHaveCount(3);
    expect((await stackCards.locator("h3").allTextContents()).map((title) => title.trim())).toEqual(
      ["فرانت‌اند", "طراحی", "بک‌اند"],
    );
    for (const item of ["React", "Next.js", "TypeScript", "Tailwind CSS"]) {
      await expect(stackCards.nth(0).getByText(item, { exact: true })).toBeVisible();
    }
    await expect(stackCards.nth(1).getByText("طراحی UI/UX", { exact: true })).toBeVisible();
    await expect(stackCards.nth(2).getByRole("note")).toHaveText(
      "بر اساس نیازمندی‌های پروژه نهایی می‌شود.",
    );

    const faq = page.locator("#services-faq");
    await expect(faq.locator("details")).toHaveCount(FA_FAQ_QUESTIONS.length);
    await expect(faq.getByRole("button")).toHaveCount(FA_FAQ_QUESTIONS.length);
    for (const question of FA_FAQ_QUESTIONS) {
      await expect(faq.getByRole("button", { name: question })).toBeVisible();
    }

    const contactCta = page.locator("section[aria-labelledby='contact-cta-title']");
    await expect(page.locator("#contact-cta-title")).toContainText(
      "پروژه‌ای در ذهن دارید؟ لایه بعدی را با هم بسازیم.",
    );
    await expect(contactCta.getByRole("link", { name: "شروع پروژه" })).toHaveAttribute(
      "href",
      "/fa/contact",
    );
    await expect(contactCta.getByRole("link", { name: "مشاهده خدمات" })).toHaveCount(0);

    const columns = await page.evaluate(() => {
      const title = document.querySelector("#services-hero h1")?.getBoundingClientRect();
      const visual = document.querySelector("#services-hero figure")?.getBoundingClientRect();
      return title && visual ? { titleLeft: title.left, visualLeft: visual.left } : null;
    });
    expect(columns).not.toBeNull();
    expect(columns!.titleLeft).toBeGreaterThan(columns!.visualLeft);
  });

  test("FAQ accordion supports keyboard toggling and keeps one answer open at a time", async ({
    page,
  }) => {
    await page.goto("/en/services");

    const details = page.locator("#services-faq details");
    const buttons = page.locator("#services-faq").getByRole("button");
    await expect(details).toHaveCount(EN_FAQ_QUESTIONS.length);
    await expect(buttons).toHaveCount(EN_FAQ_QUESTIONS.length);

    const firstButton = buttons.nth(0);
    const secondButton = buttons.nth(1);
    const firstAnswer = page.getByText(
      /It starts with a discovery conversation about your goals, audience, content, and constraints\./,
    );
    const secondAnswer = page.getByText(
      /An engagement can focus on a single discipline — such as web design, UI\/UX design, or frontend development/,
    );

    await expect(firstAnswer).toBeHidden();
    await firstButton.focus();
    await expect(firstButton).toBeFocused();

    await page.keyboard.press("Enter");
    await expect(details.nth(0)).toHaveAttribute("open", "");
    await expect(firstAnswer).toBeVisible();

    await page.keyboard.press("Enter");
    await expect(details.nth(0)).not.toHaveAttribute("open", "");
    await expect(firstAnswer).toBeHidden();

    await firstButton.focus();
    await page.keyboard.press("Enter");
    await expect(details.nth(0)).toHaveAttribute("open", "");

    await page.keyboard.press("Tab");
    await expect(secondButton).toBeFocused();
    await page.keyboard.press("Space");
    await expect(details.nth(1)).toHaveAttribute("open", "");
    await expect(secondAnswer).toBeVisible();
    await expect(details.nth(0)).not.toHaveAttribute("open", "");
    await expect(firstAnswer).toBeHidden();

    await page.keyboard.press("Space");
    await expect(details.nth(1)).not.toHaveAttribute("open", "");
    await expect(secondAnswer).toBeHidden();

    await page.keyboard.press("Enter");
    await expect(details.nth(1)).toHaveAttribute("open", "");
    await expect(secondAnswer).toBeVisible();
  });

  test("connects overview anchors and contact calls to action in both locales", async ({
    page,
  }) => {
    await page.goto("/en/services");

    await page.getByRole("link", { name: "Explore service: Web Design" }).click();
    await expect(page).toHaveURL(/\/en\/services#service-web-design$/);
    await expect(page.locator("#service-web-design")).toBeInViewport();
    await expect(
      page.locator("#service-web-design").getByRole("heading", { level: 3, name: "Web Design" }),
    ).toBeVisible();

    await page
      .locator("#service-web-design")
      .getByRole("link", { name: "Discuss this service" })
      .click();
    await expect(page).toHaveURL(/\/en\/contact$/);
    await expect(page.getByRole("heading", { level: 1 })).toContainText(
      "Let's start with a clear conversation",
    );

    await page.goto("/en/services");
    await page.locator("#services-hero").getByRole("link", { name: "Start a project" }).click();
    await expect(page).toHaveURL(/\/en\/contact$/);

    await page.goto("/en/services");
    await page
      .locator("section[aria-labelledby='contact-cta-title']")
      .getByRole("link", { name: "Start a project" })
      .click();
    await expect(page).toHaveURL(/\/en\/contact$/);

    await page.goto("/fa/services");
    await page.getByRole("link", { name: "مشاهده جزئیات خدمت: طراحی وب" }).click();
    await expect(page).toHaveURL(/\/fa\/services#service-web-design$/);
    await expect(page.locator("#service-web-design")).toBeInViewport();
    await page
      .locator("#service-web-design")
      .getByRole("link", { name: "گفتگو درباره این خدمت" })
      .click();
    await expect(page).toHaveURL(/\/fa\/contact$/);
    await expect(page.getByRole("heading", { level: 1 })).toContainText("با یک گفتگوی روشن");
  });

  test("publishes localized metadata with canonical, hreflang, and Open Graph tags", async ({
    page,
  }) => {
    await page.goto("/en/services");

    await expect(page).toHaveTitle("Services — NavaLayer");
    await expect(page.locator('meta[name="description"]')).toHaveAttribute(
      "content",
      "Web design, UI/UX design, frontend development, backend development, and software engineering services from NavaLayer.",
    );
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
      "href",
      "https://your-domain.example/en/services",
    );
    await expect(page.locator('link[rel="alternate"][hreflang="en"]')).toHaveAttribute(
      "href",
      "https://your-domain.example/en/services",
    );
    await expect(page.locator('link[rel="alternate"][hreflang="fa"]')).toHaveAttribute(
      "href",
      "https://your-domain.example/fa/services",
    );
    await expect(page.locator('link[rel="alternate"][hreflang="x-default"]')).toHaveAttribute(
      "href",
      "https://your-domain.example/en/services",
    );
    await expect(page.locator('meta[property="og:title"]')).toHaveAttribute(
      "content",
      "Services — NavaLayer",
    );
    await expect(page.locator('meta[property="og:url"]')).toHaveAttribute(
      "content",
      "https://your-domain.example/en/services",
    );
    await expect(page.locator('meta[property="og:locale"]')).toHaveAttribute("content", "en_US");

    await page.goto("/fa/services");

    await expect(page).toHaveTitle("خدمات — NavaLayer");
    await expect(page.locator('meta[name="description"]')).toHaveAttribute(
      "content",
      "خدمات طراحی وب، طراحی UI/UX، توسعه فرانت‌اند، توسعه بک‌اند و مهندسی نرم‌افزار در NavaLayer.",
    );
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
      "href",
      "https://your-domain.example/fa/services",
    );
    await expect(page.locator('link[rel="alternate"][hreflang="en"]')).toHaveAttribute(
      "href",
      "https://your-domain.example/en/services",
    );
    await expect(page.locator('link[rel="alternate"][hreflang="fa"]')).toHaveAttribute(
      "href",
      "https://your-domain.example/fa/services",
    );
    await expect(page.locator('meta[property="og:title"]')).toHaveAttribute(
      "content",
      "خدمات — NavaLayer",
    );
    await expect(page.locator('meta[property="og:url"]')).toHaveAttribute(
      "content",
      "https://your-domain.example/fa/services",
    );
    await expect(page.locator('meta[property="og:locale"]')).toHaveAttribute("content", "fa_IR");
  });

  test("keeps all sections readable and the FAQ usable without JavaScript", async ({ browser }) => {
    const context = await browser.newContext({
      javaScriptEnabled: false,
      viewport: { width: 1440, height: 1000 },
    });
    const page = await context.newPage();

    await page.goto("/en/services");
    await expect(page.getByRole("heading", { level: 1 })).toContainText("Digital experiences.");
    await expect(page.locator("#services-overview article")).toHaveCount(5);
    await expect(page.locator("#services-details section")).toHaveCount(5);
    await expect(page.locator("#services-process ol > li")).toHaveCount(6);
    await expect(page.locator("#services-stack article")).toHaveCount(3);
    await expect(page.locator("#services-faq details")).toHaveCount(EN_FAQ_QUESTIONS.length);
    await expect(page.locator("#contact-cta-title")).toBeVisible();

    const revealOpacity = await page.locator("#contact-cta-title").evaluate((element) => {
      const wrapper = element.closest("[data-reveal]") ?? element;
      return getComputedStyle(wrapper).opacity;
    });
    expect(revealOpacity).toBe("1");

    await page.locator("#services-faq summary").first().click();
    await expect(page.locator("#services-faq details").first()).toHaveAttribute("open", "");
    await expect(
      page.getByText(
        /It starts with a discovery conversation about your goals, audience, content, and constraints\./,
      ),
    ).toBeVisible();

    await page.goto("/fa/services");
    await expect(page.locator("html")).toHaveAttribute("dir", "rtl");
    await expect(page.getByRole("heading", { level: 1 })).toContainText("تجربه‌های دیجیتال،");
    await expect(page.locator("#services-faq details")).toHaveCount(FA_FAQ_QUESTIONS.length);
    await expect(page.locator("#contact-cta-title")).toBeVisible();

    await context.close();
  });

  test("shows content immediately and keeps interactions usable with reduced motion", async ({
    browser,
  }) => {
    const context = await browser.newContext({
      reducedMotion: "reduce",
      viewport: { width: 1440, height: 1000 },
    });
    const page = await context.newPage();
    await page.goto("/en/services");

    const heading = page.locator("#services-hero h1");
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

    const orbit = page.locator("#services-hero .animate-orbit");
    await expect(orbit).toHaveCount(1);
    expect(await orbit.evaluate((element) => getComputedStyle(element).animationName)).toBe("none");

    await page.locator("#services-faq").getByRole("button", { name: EN_FAQ_QUESTIONS[0] }).click();
    await expect(
      page.getByText(
        /It starts with a discovery conversation about your goals, audience, content, and constraints\./,
      ),
    ).toBeVisible();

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
    const locales = [
      { locale: "en", direction: "ltr" },
      { locale: "fa", direction: "rtl" },
    ] as const;

    for (const entry of locales) {
      for (const viewport of viewports) {
        const label = `/${entry.locale}/services @ ${viewport.width}px`;
        await page.setViewportSize(viewport);
        await page.goto(`/${entry.locale}/services`);
        await expect(page.locator("html")).toHaveAttribute("dir", entry.direction);

        const overflow = await page.evaluate(
          () => document.documentElement.scrollWidth - window.innerWidth,
        );
        expect(overflow, label).toBeLessThanOrEqual(1);

        const containmentProblems = await page.evaluate(() => {
          const selectors = [
            "#services-hero [role='img']",
            "#services-overview article",
            "#services-details section",
            "#services-process ol > li",
            "#services-stack article",
            "#services-faq details",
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
            const title = document.querySelector("#services-hero h1")?.getBoundingClientRect();
            const visual = document.querySelector("#services-hero figure")?.getBoundingClientRect();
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
            "#services-hero a",
            "#services-overview article a",
            "#services-details section a",
            "#services-faq summary",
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
});
