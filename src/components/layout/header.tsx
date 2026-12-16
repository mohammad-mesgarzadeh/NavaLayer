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
    <header className="sticky top-0 z-40 border-b border-border/80 bg-background/90 backdrop-blur-md">
      <Container className="flex h-16 items-center justify-between gap-3 lg:h-20">
        <Logo label={tc("brandHome")} />

        <DesktopNav />

        <div className="flex items-center gap-2 sm:gap-3">
          <LanguageSwitcher />
          <Button asChild size="sm" className="hidden md:inline-flex">
            <Link href="/contact">{t("cta")}</Link>
          </Button>
          <MobileNav />
        </div>
      </Container>
    </header>
  );
}
