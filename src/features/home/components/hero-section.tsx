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
      className="relative isolate overflow-hidden border-b border-border/70"
    >
      <div
        aria-hidden="true"
        className="bg-editorial-grid pointer-events-none absolute inset-0 [mask-image:linear-gradient(to_bottom,black,transparent_88%)] opacity-55"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 end-[39%] hidden w-px bg-border/60 lg:block"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -end-24 top-20 hidden size-[26rem] rounded-full border border-border/50 lg:block"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute end-[14%] top-36 hidden size-1.5 rounded-full bg-accent lg:block"
      />

      <Container className="relative grid gap-14 pt-12 pb-14 sm:pt-16 sm:pb-16 lg:grid-cols-12 lg:items-center lg:gap-10 lg:pt-20 lg:pb-20">
        <div className="flex flex-col items-start lg:col-span-7">
          <div className="animate-enter flex w-full max-w-2xl items-center gap-4">
            <p className="type-eyebrow text-accent">
              <span aria-hidden="true" className="h-px w-7 bg-accent/70" />
              {t("hero.eyebrow")}
            </p>
            <span aria-hidden="true" className="hidden h-px flex-1 bg-border sm:block" />
            <span
              aria-hidden="true"
              className="type-caption hidden text-muted/60 tabular-nums sm:inline"
            >
              01 / 06
            </span>
          </div>

          <h1
            id="hero-title"
            className="type-display animate-enter mt-7 text-foreground"
            style={{ animationDelay: "80ms" }}
          >
            <span className="block">{t("hero.titleLine1")}</span>
            <span className="block">{t("hero.titleLine2")}</span>
            <span className="block text-accent">{t("hero.titleLine3")}</span>
          </h1>

          <div
            className="animate-enter mt-8 max-w-[34rem] border-s-2 border-accent/60 ps-5"
            style={{ animationDelay: "160ms" }}
          >
            <p className="type-lead text-muted">{t("hero.description")}</p>
          </div>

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

          <div
            className="animate-enter mt-12 flex w-full max-w-2xl items-start gap-3 border-t border-border/80 pt-5"
            style={{ animationDelay: "320ms" }}
          >
            <span
              aria-hidden="true"
              className="mt-1.5 size-1.5 shrink-0 rounded-full bg-accent-secondary"
            />
            <p className="type-caption text-muted/80">{t("hero.disciplines")}</p>
          </div>
        </div>

        <div
          className="animate-enter-scale relative lg:col-span-5"
          style={{ animationDelay: "180ms" }}
        >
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
