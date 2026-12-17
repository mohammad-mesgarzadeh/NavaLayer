import { getTranslations } from "next-intl/server";

import { Logo } from "@/components/shared/logo";
import { Container } from "@/components/ui/container";
import { mainNav } from "@/config/navigation";
import { siteConfig } from "@/config/site";
import { Link } from "@/i18n/navigation";

async function getCurrentYear() {
  return new Date().getFullYear();
}

export async function Footer() {
  const t = await getTranslations("Footer");
  const tn = await getTranslations("Nav");
  const tc = await getTranslations("Common");
  const year = await getCurrentYear();

  return (
    <footer className="relative overflow-hidden border-t border-border bg-surface/25">
      <span
        aria-hidden="true"
        className="pointer-events-none absolute start-1/2 -bottom-8 -translate-x-1/2 font-display text-[clamp(5rem,17vw,13rem)] leading-none font-semibold tracking-[-0.07em] whitespace-nowrap text-foreground/[0.028] select-none rtl:translate-x-1/2"
      >
        NavaLayer
      </span>

      <Container className="relative py-16 sm:py-20">
        <div className="grid gap-12 border-b border-border pb-12 lg:grid-cols-12 lg:gap-8 lg:pb-16">
          <div className="flex flex-col gap-5 lg:col-span-5">
            <Logo label={tc("brandHome")} />
            <p className="type-body max-w-md text-muted">{t("tagline")}</p>
            <div aria-hidden="true" className="flex items-center gap-3 pt-1">
              <span className="h-px w-10 bg-accent" />
              <span className="type-caption text-muted/80">N/L</span>
            </div>
          </div>

          <nav aria-label={tn("footerNavigation")} className="flex flex-col gap-5 lg:col-span-3">
            <h2 className="type-caption text-muted/80">{t("navigationTitle")}</h2>
            <ul className="flex flex-col gap-2.5">
              {mainNav.map((item) => (
                <li key={item.key}>
                  <Link
                    href={item.href}
                    className="group type-small inline-flex items-center gap-2 text-foreground/80 transition-colors duration-200 hover:text-accent"
                  >
                    <span
                      aria-hidden="true"
                      className="h-px w-4 bg-border-strong transition-[width,background-color] duration-300 ease-editorial group-hover:w-6 group-hover:bg-accent"
                    />
                    {tn(item.key)}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <div className="flex flex-col gap-5 lg:col-span-4">
            <h2 className="type-caption text-muted/80">{t("contactTitle")}</h2>
            <div className="flex flex-col gap-2">
              <span className="type-caption text-muted/80">{t("emailLabel")}</span>
              <a
                href={`mailto:${siteConfig.placeholderEmail}`}
                className="font-display text-lg font-medium break-all text-foreground underline decoration-border-strong decoration-1 underline-offset-[6px] transition-colors duration-200 hover:text-accent hover:decoration-accent sm:text-xl"
              >
                {siteConfig.placeholderEmail}
              </a>
            </div>
          </div>
        </div>

        <div className="mt-8 flex flex-col gap-3 text-muted sm:flex-row sm:flex-wrap sm:items-center sm:justify-between lg:gap-8">
          <p className="type-small">
            © {year} {siteConfig.name}. {t("rights")}
          </p>
          <p className="type-small max-w-md text-muted/80">{t("placeholderNote")}</p>
          <p className="type-small text-muted/80">{t("builtWith")}</p>
        </div>
      </Container>
    </footer>
  );
}
