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
    <footer className="border-t border-border bg-surface/25">
      <Container className="py-14 sm:py-16">
        <div className="grid gap-10 lg:grid-cols-12 lg:gap-8">
          <div className="flex flex-col gap-5 lg:col-span-5">
            <Logo label={tc("brandHome")} />
            <p className="type-body max-w-md text-muted">{t("tagline")}</p>
          </div>

          <nav aria-label={tn("footerNavigation")} className="flex flex-col gap-4 lg:col-span-3">
            <h2 className="type-caption text-muted">{t("navigationTitle")}</h2>
            <ul className="flex flex-col gap-2.5">
              {mainNav.map((item) => (
                <li key={item.key}>
                  <Link
                    href={item.href}
                    className="type-small inline-flex text-foreground/85 transition-colors duration-200 hover:text-accent"
                  >
                    {tn(item.key)}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <div className="flex flex-col gap-4 lg:col-span-3">
            <h2 className="type-caption text-muted">{t("contactTitle")}</h2>
            <div className="flex flex-col gap-1.5">
              <span className="type-caption text-muted/80">{t("emailLabel")}</span>
              <a
                href={`mailto:${siteConfig.placeholderEmail}`}
                className="type-small break-all text-foreground/85 underline decoration-border-strong underline-offset-4 transition-colors duration-200 hover:text-accent hover:decoration-accent"
              >
                {siteConfig.placeholderEmail}
              </a>
            </div>
          </div>
        </div>

        <div className="mt-12 flex flex-col gap-3 border-t border-border pt-6 text-muted lg:flex-row lg:items-center lg:justify-between lg:gap-8">
          <p className="type-small">
            © {year} {siteConfig.name}. {t("rights")}
          </p>
          <p className="type-small max-w-xl text-muted/85">{t("placeholderNote")}</p>
          <p className="type-small text-muted/70">{t("builtWith")}</p>
        </div>
      </Container>
    </footer>
  );
}
