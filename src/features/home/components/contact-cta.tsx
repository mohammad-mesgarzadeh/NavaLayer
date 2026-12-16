import { ArrowRight } from "lucide-react";
import { getTranslations } from "next-intl/server";

import { Reveal } from "@/components/shared/reveal";
import { Button } from "@/components/ui/button";
import { Section } from "@/components/ui/section";
import { Link } from "@/i18n/navigation";

export async function ContactCTA() {
  const t = await getTranslations("Home");

  return (
    <Section aria-labelledby="contact-cta-title">
      <Reveal>
        <div className="relative overflow-hidden rounded-panel border border-border bg-surface px-6 py-12 shadow-card sm:px-10 sm:py-16 lg:px-16 lg:py-20">
          <div
            aria-hidden="true"
            className="bg-editorial-grid pointer-events-none absolute inset-0 [mask-image:radial-gradient(ellipse_at_top_right,black,transparent_72%)] opacity-50"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute end-[-6%] -top-24 size-72 rounded-full bg-accent/10 blur-3xl"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute start-[10%] -bottom-28 size-64 rounded-full bg-accent-secondary/10 blur-3xl"
          />

          <div className="relative max-w-3xl">
            <p className="type-eyebrow text-accent">
              <span aria-hidden="true" className="size-1.5 rounded-full bg-accent" />
              {t("contactCta.eyebrow")}
            </p>
            <h2 id="contact-cta-title" className="type-h2 mt-5 text-foreground">
              {t("contactCta.title")}
            </h2>
            <p className="type-lead mt-5 max-w-2xl text-muted">{t("contactCta.description")}</p>
            <div className="mt-9 flex flex-wrap items-center gap-3">
              <Button asChild size="lg">
                <Link href="/contact">
                  {t("contactCta.primaryCta")}
                  <ArrowRight
                    aria-hidden="true"
                    className="transition-transform duration-300 ease-editorial group-hover:translate-x-0.5 rtl:rotate-180 rtl:group-hover:-translate-x-0.5"
                  />
                </Link>
              </Button>
              <Button asChild size="lg" variant="outline">
                <Link href="/services">{t("contactCta.secondaryCta")}</Link>
              </Button>
            </div>
          </div>
        </div>
      </Reveal>
    </Section>
  );
}
