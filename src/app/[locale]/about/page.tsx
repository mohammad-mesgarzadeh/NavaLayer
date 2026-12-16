import type { Metadata } from "next";
import { ArrowRight } from "lucide-react";
import { getLocale, getTranslations } from "next-intl/server";

import { PageHeader } from "@/components/shared/page-header";
import { PlaceholderNotice } from "@/components/shared/placeholder-notice";
import { Button } from "@/components/ui/button";
import { Section } from "@/components/ui/section";
import { SectionHeading } from "@/components/ui/section-heading";
import { services } from "@/data/services";
import { PrinciplesGrid } from "@/features/about/components/principles-grid";
import { ContactCTA } from "@/features/home/components/contact-cta";
import { ServicesGrid } from "@/features/services/components/services-grid";
import { Link } from "@/i18n/navigation";
import { buildMetadata } from "@/lib/metadata";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  const t = await getTranslations({ locale, namespace: "Metadata.pages.about" });

  return buildMetadata({
    locale,
    title: t("title"),
    description: t("description"),
    path: "/about",
  });
}

export default async function AboutPage() {
  const t = await getTranslations("Pages.about");

  return (
    <>
      <PageHeader eyebrow={t("eyebrow")} title={t("title")} description={t("intro")}>
        <PlaceholderNotice className="max-w-2xl">{t("placeholderNote")}</PlaceholderNotice>
      </PageHeader>

      <Section aria-labelledby="principles-title">
        <div className="grid gap-10 lg:grid-cols-12 lg:gap-8">
          <div className="lg:col-span-4">
            <SectionHeading
              id="principles-title"
              eyebrow={t("eyebrow")}
              title={t("principlesTitle")}
            />
          </div>
          <div className="lg:col-span-8">
            <PrinciplesGrid />
          </div>
        </div>
      </Section>

      <Section tone="surface" aria-labelledby="capabilities-title">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between sm:gap-10">
          <SectionHeading
            id="capabilities-title"
            eyebrow={t("eyebrow")}
            title={t("capabilitiesTitle")}
            description={t("capabilitiesDescription")}
          />
          <Button asChild variant="outline" className="shrink-0 self-start sm:self-auto">
            <Link href="/services">
              {t("capabilitiesCta")}
              <ArrowRight
                aria-hidden="true"
                className="transition-transform duration-300 ease-editorial group-hover:translate-x-0.5 rtl:rotate-180 rtl:group-hover:-translate-x-0.5"
              />
            </Link>
          </Button>
        </div>

        <ServicesGrid services={services} variant="compact" className="mt-12 sm:mt-16" />
      </Section>

      <ContactCTA />
    </>
  );
}
