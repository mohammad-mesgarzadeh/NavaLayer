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
    <Section id="about" tone="surface" aria-labelledby="home-about-title">
      <div className="grid gap-10 lg:grid-cols-12 lg:gap-8">
        <div className="lg:col-span-6">
          <SectionHeading
            id="home-about-title"
            eyebrow={t("about.eyebrow")}
            title={t("about.title")}
          />
          <PlaceholderNotice className="mt-8 max-w-xl">
            {t("about.placeholderNote")}
          </PlaceholderNotice>
        </div>

        <Reveal className="flex flex-col gap-6 lg:col-span-5 lg:col-start-8 lg:pt-2">
          <p className="type-lead text-foreground/90">{t("about.description")}</p>
          <p className="type-body text-muted">{t("about.secondary")}</p>
          <div className="pt-1">
            <Button asChild variant="secondary">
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
