import { ArrowUpRight } from "lucide-react";
import { getTranslations } from "next-intl/server";

import { DesktopNav } from "@/components/navigation/desktop-nav";
import { LanguageSwitcher } from "@/components/navigation/language-switcher";
import { MobileNav } from "@/components/navigation/mobile-nav";
import { Logo } from "@/components/shared/logo";
import { Button } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { Link } from "@/i18n/navigation";

export async function Header() {
  const t = await getTranslations("Nav");
  const tc = await getTranslations("Common");

  return (
    <header className="sticky top-0 z-40 border-b border-border/70 bg-background/85 backdrop-blur-md supports-[backdrop-filter]:bg-background/75">
      <Container className="relative flex h-[4.25rem] items-center justify-between gap-4 lg:h-20">
        <span
          aria-hidden="true"
          className="pointer-events-none absolute start-0 bottom-0 hidden h-px w-20 bg-accent/70 lg:block"
        />

        <Logo label={tc("brandHome")} />

        <DesktopNav />

        <div className="flex items-center gap-2 sm:gap-3">
          <LanguageSwitcher />
          <span aria-hidden="true" className="hidden h-5 w-px bg-border lg:block" />
          <Button asChild size="sm" className="hidden h-9 px-4 text-[0.8125rem] md:inline-flex">
            <Link href="/contact">
              {t("cta")}
              <ArrowUpRight
                aria-hidden="true"
                className="transition-transform duration-300 ease-editorial group-hover:translate-x-0.5 group-hover:-translate-y-0.5 rtl:-scale-x-100 rtl:group-hover:-translate-x-0.5"
              />
            </Link>
          </Button>
          <MobileNav />
        </div>
      </Container>
    </header>
  );
}
