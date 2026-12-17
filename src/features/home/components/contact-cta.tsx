import { ArrowRight, ArrowUpRight } from "lucide-react";
import { getTranslations } from "next-intl/server";

import { Reveal } from "@/components/shared/reveal";
import { Button } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { Section } from "@/components/ui/section";
import { Link } from "@/i18n/navigation";

interface ContactCTAProps {
  /** Optional decorative section numeral used on inner pages. */
  index?: string;
  /** Hide the secondary services link on the Services page itself. */
  showSecondary?: boolean;
}

export async function ContactCTA({ index, showSecondary = true }: ContactCTAProps) {
  const t = await getTranslations("Home");

  return (
    <Section
      aria-labelledby="contact-cta-title"
      container={false}
      className="relative overflow-hidden border-y border-border bg-surface/50"
    >
      <div
        aria-hidden="true"
        className="bg-editorial-grid pointer-events-none absolute inset-0 [mask-image:radial-gradient(ellipse_at_center,black,transparent_78%)] opacity-40"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -end-24 -top-24 size-[28rem] rounded-full border border-border/60"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -end-10 -top-10 size-[18rem] rounded-full border border-accent/20"
      />

      <Container className="relative">
        <Reveal>
          <div className="grid gap-10 lg:grid-cols-12 lg:items-end lg:gap-10">
            <div className="lg:col-span-8">
              <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
                {index ? (
                  <span aria-hidden="true" className="type-caption text-muted/60 tabular-nums">
                    {index}
                  </span>
                ) : null}
                <span aria-hidden="true" className="h-px w-8 bg-accent/70" />
                <p className="type-eyebrow text-accent">{t("contactCta.eyebrow")}</p>
              </div>

              <h2
                id="contact-cta-title"
                className="type-h2 mt-6 max-w-4xl text-balance text-foreground"
              >
                {t("contactCta.title")}
              </h2>
              <p className="type-lead mt-5 max-w-2xl text-muted">{t("contactCta.description")}</p>
            </div>

            <div className="flex flex-col gap-3 lg:col-span-4 lg:border-s lg:border-border lg:ps-8">
              <Button asChild size="lg" className="w-full justify-between">
                <Link href="/contact">
                  {t("contactCta.primaryCta")}
                  <ArrowRight
                    aria-hidden="true"
                    className="transition-transform duration-300 ease-editorial group-hover:translate-x-0.5 rtl:rotate-180 rtl:group-hover:-translate-x-0.5"
                  />
                </Link>
              </Button>
              {showSecondary ? (
                <Button asChild size="lg" variant="outline" className="w-full justify-between">
                  <Link href="/services">
                    {t("contactCta.secondaryCta")}
                    <ArrowUpRight
                      aria-hidden="true"
                      className="transition-transform duration-300 ease-editorial group-hover:translate-x-0.5 group-hover:-translate-y-0.5 rtl:-scale-x-100 rtl:group-hover:-translate-x-0.5"
                    />
                  </Link>
                </Button>
              ) : null}
            </div>
          </div>
        </Reveal>
      </Container>
    </Section>
  );
}
