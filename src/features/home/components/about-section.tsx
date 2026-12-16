import { ArrowUpRight } from "lucide-react";
import { getTranslations } from "next-intl/server";

import { PlaceholderNotice } from "@/components/shared/placeholder-notice";
import { Reveal } from "@/components/shared/reveal";
import { Button } from "@/components/ui/button";
import { Section } from "@/components/ui/section";
import { SectionHeading } from "@/components/ui/section-heading";
import { Link } from "@/i18n/navigation";

export async function AboutSection() {
  const t = await getTranslations("Home");

  return (
    <Section
      id="about"
      tone="surface"
      aria-labelledby="home-about-title"
      className="relative overflow-hidden"
    >
      <span
        aria-hidden="true"
        className="pointer-events-none absolute end-4 -bottom-16 hidden font-display text-[18rem] leading-none font-semibold tracking-[-0.08em] text-foreground/[0.025] select-none lg:block"
      >
        N
      </span>

      <div className="relative grid gap-10 lg:grid-cols-12 lg:gap-8">
        <div className="lg:col-span-5">
          <SectionHeading
            id="home-about-title"
            index="04"
            eyebrow={t("about.eyebrow")}
            title={t("about.title")}
          />
          <PlaceholderNotice className="mt-8 max-w-md border-border-strong/70 bg-background/30">
            {t("about.placeholderNote")}
          </PlaceholderNotice>
        </div>

        <Reveal className="relative flex flex-col gap-7 lg:col-span-6 lg:col-start-7 lg:border-s lg:border-border lg:ps-10">
          <span
            aria-hidden="true"
            className="absolute start-0 top-0 hidden h-16 w-px bg-accent lg:block"
          />
          <p className="type-statement text-foreground">{t("about.description")}</p>
          <div className="flex items-start gap-4 border-t border-border pt-6">
            <span
              aria-hidden="true"
              className="mt-2 size-1.5 shrink-0 rounded-full bg-accent-secondary"
            />
            <p className="type-body max-w-lg text-muted">{t("about.secondary")}</p>
          </div>
          <div className="pt-1">
            <Button asChild variant="outline">
              <Link href="/about">
                {t("about.cta")}
                <ArrowUpRight
                  aria-hidden="true"
                  className="transition-transform duration-300 ease-editorial group-hover:translate-x-0.5 group-hover:-translate-y-0.5 rtl:-scale-x-100 rtl:group-hover:-translate-x-0.5"
                />
              </Link>
            </Button>
          </div>
        </Reveal>
      </div>
    </Section>
  );
}
