import { expect, test, type Page } from "@playwright/test";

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

test.describe("Contact page", () => {
  test("renders the complete English contact page with hero, info, and preview form", async ({
    page,
  }) => {
    const response = await page.goto("/en/contact");
    expect(response?.status()).toBe(200);

    await expect(page.locator("html")).toHaveAttribute("lang", "en");
    await expect(page.locator("html")).toHaveAttribute("dir", "ltr");

    const heading = page.getByRole("heading", { level: 1 });
    await expect(heading).toHaveCount(1);
    await expect(heading).toContainText("Have a Project in Mind?");
    await expect(heading).toContainText("Let's start with a clear conversation.");

    const hero = page.locator("#contact-hero");
    await expect(hero.getByText("Contact", { exact: true })).toBeVisible();
    await expect(hero.getByText("Front-end preview only", { exact: true })).toBeVisible();
    await expect(hero.getByText(/Share what you are building, who it serves/)).toBeVisible();
    await expect(hero.getByRole("link", { name: "Share your project brief" })).toHaveAttribute(
      "href",
      "#contact-form",
    );
    await expect(hero.getByRole("link", { name: "What to include" })).toHaveAttribute(
      "href",
      "#contact-information",
    );
    await expect(
      hero.getByRole("img", {
        name: "Abstract project brief visual representing a contact form preview.",
      }),
    ).toBeVisible();
    await expect(hero.getByText(/no message is sent from this page/)).toBeVisible();

    const sequence = ["#contact-hero", "#contact-information", "#contact-form-title"];
    const tops = await Promise.all(sequence.map((selector) => getSectionTop(page, selector)));
    expect(tops.every((top): top is number => top !== null)).toBe(true);
    for (let index = 1; index < tops.length; index += 1) {
      expect(tops[index] as number).toBeGreaterThan(tops[index - 1] as number);
    }

    const info = page.locator("#contact-information");
    await expect(info.getByRole("heading", { name: "A direct place to start." })).toBeVisible();
    await expect(info.getByText("Placeholder address", { exact: true })).toBeVisible();
    await expect(info.getByRole("link", { name: "hello@navalayer.example" })).toHaveAttribute(
      "href",
      "mailto:hello@navalayer.example",
    );
    await expect(
      info.getByText("Placeholder contact detail — replace with the real address before launch."),
    ).toBeVisible();
    await expect(info.getByText("Languages", { exact: true })).toBeVisible();
    await expect(info.getByText("English & Persian", { exact: true })).toBeVisible();
    await expect(info.getByText("Availability", { exact: true })).toBeVisible();
    await expect(info.getByText("Editable placeholder", { exact: true })).toBeVisible();
    await expect(info.getByText(/contact details come from src\/config\/site.ts/)).toBeVisible();

    const nextSteps = info.locator("ul").first().locator("li");
    await expect(nextSteps).toHaveCount(4);
    expect((await nextSteps.allTextContents()).map((item) => item.trim())).toEqual([
      "What you are building",
      "Who it is for",
      "Timeline and rough scope",
      "Links or references",
    ]);

    await expect(page.locator("#contact-alternatives")).toHaveCount(0);
    await expect(info.getByText("Contact alternatives")).toHaveCount(0);

    const form = page.locator("#contact-form");
    await expect(form.getByRole("heading", { name: "Project inquiry" })).toBeVisible();
    await expect(form.getByLabel(/Full Name/)).toBeVisible();
    await expect(form.getByLabel(/^Email/)).toBeVisible();
    await expect(form.getByLabel(/Project Type/)).toBeVisible();
    await expect(form.getByLabel(/Budget Range/)).toBeVisible();
    await expect(form.getByLabel(/Project Details/)).toBeVisible();
    await expect(form.getByLabel(/Full Name/)).toHaveAttribute("required", "");
    await expect(form.getByLabel(/^Email/)).toHaveAttribute("required", "");
    await expect(form.getByLabel(/Project Type/)).toHaveAttribute("required", "");
    await expect(form.getByLabel(/Project Details/)).toHaveAttribute("required", "");
    await expect(form.getByLabel(/Budget Range/)).not.toHaveAttribute("required", "");
    await expect(form.getByRole("button", { name: "Send message" })).toBeVisible();
    await expect(form.getByText(/Fields marked \* are required/)).toBeVisible();
    await expect(
      form.getByText(
        "Privacy: this preview runs entirely in your browser. Your details are not transmitted or saved.",
      ),
    ).toBeVisible();

    const budget = form.getByLabel(/Budget Range/);
    await expect(budget).toHaveAttribute("aria-describedby", /budgetRange-hint/);
    await expect(page.locator("#budgetRange-hint")).toHaveText(
      "Optional — choose a rough range or leave it blank.",
    );
    expect(
      await budget
        .locator("option")
        .evaluateAll((options) => options.map((option) => option.getAttribute("value"))),
    ).toEqual(["", "under-2k", "2k-5k", "5k-10k", "10k-plus", "not-sure"]);

    const columns = await page.evaluate(() => {
      const title = document.querySelector("#contact-hero h1")?.getBoundingClientRect();
      const visual = document.querySelector("#contact-hero figure")?.getBoundingClientRect();
      return title && visual ? { titleLeft: title.left, visualLeft: visual.left } : null;
    });
    expect(columns).not.toBeNull();
    expect(columns!.titleLeft).toBeLessThan(columns!.visualLeft);
  });

  test("renders the Persian contact page in RTL with localized copy and mirrored layout", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1440, height: 1000 });
    const response = await page.goto("/fa/contact");
    expect(response?.status()).toBe(200);

    await expect(page.locator("html")).toHaveAttribute("lang", "fa");
    await expect(page.locator("html")).toHaveAttribute("dir", "rtl");

    const heading = page.getByRole("heading", { level: 1 });
    await expect(heading).toHaveCount(1);
    await expect(heading).toContainText("برای شروع یک پروژه آماده‌ای؟");
    await expect(heading).toContainText("با یک گفتگوی روشن شروع کنیم.");

    const hero = page.locator("#contact-hero");
    await expect(hero.getByText("تماس", { exact: true })).toBeVisible();
    await expect(hero.getByText("فقط پیش‌نمایش فرانت‌اند", { exact: true })).toBeVisible();
    await expect(hero.getByRole("link", { name: "ارسال خلاصه پروژه" })).toHaveAttribute(
      "href",
      "#contact-form",
    );
    await expect(hero.getByRole("link", { name: "چه چیزهایی بنویسید" })).toHaveAttribute(
      "href",
      "#contact-information",
    );
    await expect(
      hero.getByRole("img", {
        name: "نمای انتزاعی خلاصه پروژه برای پیش‌نمایش فرم تماس.",
      }),
    ).toBeVisible();
    await expect(hero.getByText(/هیچ پیامی از این صفحه ارسال نمی‌شود/)).toBeVisible();

    const info = page.locator("#contact-information");
    await expect(info.getByRole("heading", { name: "نقطه‌ای مستقیم برای شروع." })).toBeVisible();
    await expect(info.getByText("نشانی جای‌نگهدار", { exact: true })).toBeVisible();
    await expect(info.getByRole("link", { name: "hello@navalayer.example" })).toHaveAttribute(
      "href",
      "mailto:hello@navalayer.example",
    );
    await expect(info.getByText("زبان‌ها", { exact: true })).toBeVisible();
    await expect(info.getByText("انگلیسی و فارسی", { exact: true })).toBeVisible();
    await expect(info.getByText("وضعیت پذیرش پروژه", { exact: true })).toBeVisible();
    await expect(info.getByText("جای‌نگهدار قابل ویرایش", { exact: true })).toBeVisible();
    await expect(info.getByText(/اطلاعات تماس از src\/config\/site\.ts/)).toBeVisible();

    const nextSteps = info.locator("ul").first().locator("li");
    await expect(nextSteps).toHaveCount(4);
    expect((await nextSteps.allTextContents()).map((item) => item.trim())).toEqual([
      "چه چیزی می‌سازید",
      "مخاطب آن چه کسانی هستند",
      "زمان‌بندی و محدوده تقریبی کار",
      "پیوندها یا نمونه‌های مشابه",
    ]);

    await expect(page.locator("#contact-alternatives")).toHaveCount(0);
    await expect(info.getByText("راه‌های ارتباطی جایگزین")).toHaveCount(0);

    const form = page.locator("#contact-form");
    await expect(form.getByLabel(/نام کامل/)).toBeVisible();
    await expect(form.getByLabel(/^ایمیل/)).toBeVisible();
    await expect(form.getByLabel(/نوع پروژه/)).toBeVisible();
    await expect(form.getByLabel(/بازه بودجه/)).toBeVisible();
    await expect(form.getByLabel(/جزئیات پروژه/)).toBeVisible();
    await expect(form.getByRole("button", { name: "ارسال پیام" })).toBeVisible();
    await expect(form.getByText(/فیلدهای علامت‌دار/)).toBeVisible();
    await expect(
      form.getByText(
        "حریم خصوصی: این پیش‌نمایش کاملاً در مرورگر شما اجرا می‌شود. اطلاعات شما منتقل یا ذخیره نمی‌شود.",
      ),
    ).toBeVisible();

    const columns = await page.evaluate(() => {
      const title = document.querySelector("#contact-hero h1")?.getBoundingClientRect();
      const visual = document.querySelector("#contact-hero figure")?.getBoundingClientRect();
      return title && visual ? { titleLeft: title.left, visualLeft: visual.left } : null;
    });
    expect(columns).not.toBeNull();
    expect(columns!.titleLeft).toBeGreaterThan(columns!.visualLeft);
  });

  test("connects hero anchors and header navigation to the form and information", async ({
    page,
  }) => {
    await page.goto("/en/contact");

    const primaryNav = page.getByRole("navigation", { name: "Primary navigation" });
    await expect(primaryNav.getByRole("link", { name: "Contact" })).toHaveAttribute(
      "aria-current",
      "page",
    );

    await page
      .locator("#contact-hero")
      .getByRole("link", { name: "Share your project brief" })
      .click();
    await expect(page).toHaveURL(/\/en\/contact#contact-form$/);
    await expect(page.locator("#contact-form")).toBeInViewport();

    await page.locator("#contact-hero").getByRole("link", { name: "What to include" }).click();
    await expect(page).toHaveURL(/\/en\/contact#contact-information$/);
    await expect(page.locator("#contact-information")).toBeInViewport();

    await primaryNav.getByRole("link", { name: "About" }).click();
    await expect(page).toHaveURL(/\/en\/about$/);
    await expect(page.getByRole("heading", { level: 1 })).toContainText("Design with intent.");
  });

  test("validates required fields, links errors to controls, and focuses the first invalid field", async ({
    page,
  }) => {
    await page.goto("/en/contact");
    const form = page.locator("#contact-form");
    await form.getByRole("button", { name: "Send message" }).click();

    await expect(form.getByText("Please enter your name (at least 2 characters).")).toBeVisible();
    await expect(form.getByText("Please enter a valid email address.")).toBeVisible();
    await expect(form.getByText("Please select a project type.")).toBeVisible();
    await expect(
      form.getByText("Please add a little more detail (at least 20 characters)."),
    ).toBeVisible();

    const name = form.getByLabel(/Full Name/);
    await expect(name).toBeFocused();
    await expect(name).toHaveAttribute("aria-invalid", "true");
    await expect(name).toHaveAttribute("aria-describedby", "name-error");
    await expect(form.getByLabel(/^Email/)).toHaveAttribute("aria-invalid", "true");
    await expect(form.getByLabel(/Project Type/)).toHaveAttribute("aria-invalid", "true");
    await expect(form.getByLabel(/Project Details/)).toHaveAttribute("aria-invalid", "true");
    await expect(form.getByLabel(/Budget Range/)).toHaveAttribute("aria-invalid", "false");
    await expect(form.locator("#budgetRange-hint")).toBeVisible();
    await expect(form.getByRole("alert")).toHaveCount(4);
    await expect(form).toHaveAttribute("data-state", "idle");
    await expect(page.getByText(/no message was sent or stored/i)).toHaveCount(0);

    await expect(form.getByText("Budget Range is optional.")).toBeVisible();
  });

  test("treats Budget Range as optional and keeps submission preview-only with visible checking state", async ({
    page,
  }) => {
    await page.goto("/en/contact");

    const writeRequests: string[] = [];
    page.on("request", (request) => {
      if (request.method() !== "GET") {
        writeRequests.push(`${request.method()} ${request.url()}`);
      }
    });

    const form = page.locator("#contact-form");
    await form.getByLabel(/Full Name/).fill("Test Person");
    await form.getByLabel(/^Email/).fill("test@example.com");
    await form.getByLabel(/Project Type/).selectOption("website");
    await form
      .getByLabel(/Project Details/)
      .fill("A placeholder message with enough detail to pass validation.");

    await expect(form.getByLabel(/Budget Range/)).toHaveValue("");
    await form.getByRole("button", { name: "Send message" }).click();

    await expect(form).toHaveAttribute("data-state", "checking");
    await expect(form).toHaveAttribute("aria-busy", "true");
    await expect(form.getByRole("button", { name: "Checking preview…" })).toBeDisabled();
    await expect(
      form.getByText("Checking your details locally — nothing is being sent."),
    ).toBeVisible();

    await expect(form).toHaveAttribute("data-state", "preview");
    await expect(form).toHaveAttribute("aria-busy", "false");
    await expect(
      form.getByText(/no message was sent or stored\. Backend delivery will be connected/i),
    ).toBeVisible();
    await expect(form.getByRole("button", { name: "Send message" })).toBeEnabled();
    await expect(form.getByLabel(/Budget Range/)).toHaveValue("");

    await form.getByLabel(/Budget Range/).selectOption("5k-10k");
    await expect(form).toHaveAttribute("data-state", "idle");
    await expect(page.getByText(/no message was sent or stored/i)).toHaveCount(0);
    await form.getByRole("button", { name: "Send message" }).click();
    await expect(
      form.getByText(/no message was sent or stored\. Backend delivery will be connected/i),
    ).toBeVisible();
    await expect(form.getByLabel(/Budget Range/)).toHaveValue("5k-10k");

    expect(writeRequests).toEqual([]);
  });

  test("supports keyboard navigation, error clearing, and optional field selection", async ({
    page,
  }) => {
    await page.goto("/en/contact");
    const form = page.locator("#contact-form");

    await form.getByRole("button", { name: "Send message" }).click();
    const name = form.getByLabel(/Full Name/);
    await expect(name).toBeFocused();

    await page.keyboard.type("Test Person");
    await expect(form.getByText("Please enter your name (at least 2 characters).")).toHaveCount(0);

    await page.keyboard.press("Tab");
    const email = form.getByLabel(/^Email/);
    await expect(email).toBeFocused();
    await page.keyboard.type("keyboard@example.com");

    await page.keyboard.press("Tab");
    const projectType = form.getByLabel(/Project Type/);
    await expect(projectType).toBeFocused();
    await page.keyboard.press("ArrowDown");
    await expect(projectType).not.toHaveValue("");

    await page.keyboard.press("Tab");
    const budget = form.getByLabel(/Budget Range/);
    await expect(budget).toBeFocused();
    await page.keyboard.press("ArrowDown");
    await expect(budget).not.toHaveValue("");

    await page.keyboard.press("Tab");
    const message = form.getByLabel(/Project Details/);
    await expect(message).toBeFocused();
    await page.keyboard.type("A keyboard-filled message with enough detail to pass validation.");

    await page.keyboard.press("Tab");
    const submit = form.getByRole("button", { name: "Send message" });
    await expect(submit).toBeFocused();
    await page.keyboard.press("Enter");

    await expect(form).toHaveAttribute("data-state", "checking");
    await expect(
      form.getByText(/no message was sent or stored\. Backend delivery will be connected/i),
    ).toBeVisible();
  });

  test("publishes localized Contact metadata with canonical, hreflang, and Open Graph tags", async ({
    page,
  }) => {
    await page.goto("/en/contact");

    await expect(page).toHaveTitle("Contact — NavaLayer");
    await expect(page.locator('meta[name="description"]')).toHaveAttribute(
      "content",
      "Start a conversation with NavaLayer about your next website, digital product, or software project.",
    );
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
      "href",
      "https://your-domain.example/en/contact",
    );
    await expect(page.locator('link[rel="alternate"][hreflang="en"]')).toHaveAttribute(
      "href",
      "https://your-domain.example/en/contact",
    );
    await expect(page.locator('link[rel="alternate"][hreflang="fa"]')).toHaveAttribute(
      "href",
      "https://your-domain.example/fa/contact",
    );
    await expect(page.locator('link[rel="alternate"][hreflang="x-default"]')).toHaveAttribute(
      "href",
      "https://your-domain.example/en/contact",
    );
    await expect(page.locator('meta[property="og:title"]')).toHaveAttribute(
      "content",
      "Contact — NavaLayer",
    );
    await expect(page.locator('meta[property="og:url"]')).toHaveAttribute(
      "content",
      "https://your-domain.example/en/contact",
    );
    await expect(page.locator('meta[property="og:locale"]')).toHaveAttribute("content", "en_US");

    await page.goto("/fa/contact");

    await expect(page).toHaveTitle("تماس — NavaLayer");
    await expect(page.locator('meta[name="description"]')).toHaveAttribute(
      "content",
      "گفتگو با NavaLayer درباره وب‌سایت، محصول دیجیتال یا پروژه نرم‌افزاری بعدی شما.",
    );
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
      "href",
      "https://your-domain.example/fa/contact",
    );
    await expect(page.locator('link[rel="alternate"][hreflang="en"]')).toHaveAttribute(
      "href",
      "https://your-domain.example/en/contact",
    );
    await expect(page.locator('link[rel="alternate"][hreflang="fa"]')).toHaveAttribute(
      "href",
      "https://your-domain.example/fa/contact",
    );
    await expect(page.locator('meta[property="og:title"]')).toHaveAttribute(
      "content",
      "تماس — NavaLayer",
    );
    await expect(page.locator('meta[property="og:url"]')).toHaveAttribute(
      "content",
      "https://your-domain.example/fa/contact",
    );
    await expect(page.locator('meta[property="og:locale"]')).toHaveAttribute("content", "fa_IR");
  });

  test("keeps Contact page content and preview form readable without JavaScript", async ({
    browser,
  }) => {
    const context = await browser.newContext({
      javaScriptEnabled: false,
      viewport: { width: 1440, height: 1000 },
    });
    const page = await context.newPage();

    await page.goto("/en/contact");
    await expect(page.getByRole("heading", { level: 1 })).toContainText("Have a Project in Mind?");
    await expect(page.locator("#contact-hero [role='img']")).toBeVisible();
    await expect(page.locator("#contact-information")).toBeVisible();
    await expect(page.locator("#contact-information a[href^='mailto:']")).toBeVisible();
    await expect(page.locator("#contact-form")).toBeVisible();
    await expect(page.locator("#contact-form input")).toHaveCount(2);
    await expect(page.locator("#contact-form select")).toHaveCount(2);
    await expect(page.locator("#contact-form textarea")).toHaveCount(1);
    await expect(page.locator("#contact-form button[type='submit']")).toBeVisible();
    await expect(page.locator("#contact-alternatives")).toHaveCount(0);

    await page.goto("/fa/contact");
    await expect(page.locator("html")).toHaveAttribute("dir", "rtl");
    await expect(page.getByRole("heading", { level: 1 })).toContainText(
      "برای شروع یک پروژه آماده‌ای؟",
    );
    await expect(page.locator("#contact-form")).toBeVisible();
    await expect(page.locator("#contact-form button[type='submit']")).toBeVisible();

    await context.close();
  });

  test("shows Contact content immediately and keeps the form usable with reduced motion", async ({
    browser,
  }) => {
    const context = await browser.newContext({
      reducedMotion: "reduce",
      viewport: { width: 1440, height: 1000 },
    });
    const page = await context.newPage();
    await page.goto("/en/contact");

    const heading = page.locator("#contact-hero h1");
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

    const orbit = page.locator("#contact-hero .animate-orbit");
    await expect(orbit).toHaveCount(1);
    expect(await orbit.evaluate((element) => getComputedStyle(element).animationName)).toBe("none");

    await page.getByRole("button", { name: "Send message" }).click();
    await expect(page.getByText("Please enter your name (at least 2 characters).")).toBeVisible();

    await context.close();
  });

  test("keeps Contact layouts contained, mirrored, and touch-friendly across locales and viewports", async ({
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
        const label = `/${entry.locale}/contact @ ${viewport.width}px`;
        await page.setViewportSize(viewport);
        await page.goto(`/${entry.locale}/contact`);
        await expect(page.locator("html")).toHaveAttribute("dir", entry.direction);

        const overflow = await page.evaluate(
          () => document.documentElement.scrollWidth - window.innerWidth,
        );
        expect(overflow, label).toBeLessThanOrEqual(1);

        const containmentProblems = await page.evaluate(() => {
          const selectors = [
            "#contact-hero [role='img']",
            "#contact-information aside > *",
            "#contact-form",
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
            const title = document.querySelector("#contact-hero h1")?.getBoundingClientRect();
            const visual = document.querySelector("#contact-hero figure")?.getBoundingClientRect();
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
            "#contact-hero a",
            "#contact-information a",
            "#contact-form input",
            "#contact-form select",
            "#contact-form button",
          ];
          for (const selector of touchSelectors) {
            const targets = await page.locator(selector).evaluateAll((elements) =>
              elements.map((element) => ({
                height: element.getBoundingClientRect().height,
                label: element.textContent?.trim().slice(0, 40) ?? element.id,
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

  test("exposes accessible Contact headings, labels, and live status regions", async ({ page }) => {
    await page.goto("/en/contact");

    await expect(page.getByRole("heading", { level: 1 })).toHaveCount(1);
    await expect(
      page.getByRole("img", {
        name: "Abstract project brief visual representing a contact form preview.",
      }),
    ).toBeVisible();

    const form = page.getByRole("form", { name: "Project inquiry" });
    await expect(form).toBeVisible();
    await expect(form.locator('[aria-live="polite"]')).toHaveCount(1);

    const name = form.getByLabel(/Full Name/);
    const email = form.getByLabel(/^Email/);
    const projectType = form.getByLabel(/Project Type/);
    const budget = form.getByLabel(/Budget Range/);
    const message = form.getByLabel(/Project Details/);
    for (const control of [name, email, projectType, budget, message]) {
      await expect(control).toBeVisible();
    }
    await expect(budget).not.toHaveAttribute("required", "");
    await expect(budget).toHaveAttribute("aria-describedby", /budgetRange-hint/);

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
  });
});
