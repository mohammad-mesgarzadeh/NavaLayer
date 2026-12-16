import { ArrowRight } from "lucide-react";
import { getTranslations } from "next-intl/server";

import { Button } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { Link } from "@/i18n/navigation";

import { HeroVisual } from "./hero-visual";

export async function HeroSection() {
  const t = await getTranslations("Home");

  return (
    <section
      aria-labelledby="hero-title"
      className="relative overflow-hidden border-b border-border/70"
    >
      <div
        aria-hidden="true"
        className="bg-editorial-grid pointer-events-none absolute inset-0 [mask-image:radial-gradient(ellipse_at_top_left,black,transparent_72%)] opacity-60"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute end-[-10%] -top-32 size-[28rem] rounded-full bg-accent-secondary/10 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute start-[-8%] bottom-[-20%] size-[24rem] rounded-full bg-accent/10 blur-3xl"
      />

      <Container className="relative grid gap-14 pt-14 pb-18 sm:pt-20 lg:grid-cols-12 lg:items-center lg:gap-10 lg:pt-24 lg:pb-28">
        <div className="flex flex-col items-start lg:col-span-7">
          <p className="type-eyebrow animate-enter text-accent">
            <span aria-hidden="true" className="size-1.5 rounded-full bg-accent" />
            {t("hero.eyebrow")}
          </p>

          <h1
            id="hero-title"
            className="type-display animate-enter mt-6 text-foreground"
            style={{ animationDelay: "80ms" }}
          >
            <span className="block">{t("hero.titleLine1")}</span>
            <span className="block">{t("hero.titleLine2")}</span>
            <span className="block text-accent">{t("hero.titleLine3")}</span>
          </h1>

          <p
            className="type-lead animate-enter mt-7 max-w-xl text-muted"
            style={{ animationDelay: "160ms" }}
          >
            {t("hero.description")}
          </p>

          <div
            className="animate-enter mt-9 flex flex-wrap items-center gap-3"
            style={{ animationDelay: "240ms" }}
          >
            <Button asChild size="lg">
              <Link href="/work">
                {t("hero.primaryCta")}
                <ArrowRight
                  aria-hidden="true"
                  className="transition-transform duration-300 ease-editorial group-hover:translate-x-0.5 rtl:rotate-180 rtl:group-hover:-translate-x-0.5"
                />
              </Link>
            </Button>
            <Button asChild variant="outline" size="lg">
              <Link href="/contact">{t("hero.secondaryCta")}</Link>
            </Button>
          </div>

          <p
            className="type-caption animate-enter mt-10 border-t border-border/80 pt-5 text-muted"
            style={{ animationDelay: "320ms" }}
          >
            {t("hero.disciplines")}
          </p>
        </div>

        <div className="animate-enter-scale lg:col-span-5" style={{ animationDelay: "180ms" }}>
          <HeroVisual
            eyebrow={t("hero.visualEyebrow")}
            caption={t("hero.visualCaption")}
            ariaLabel={t("hero.visualAriaLabel")}
          />
        </div>
      </Container>
    </section>
  );
}
