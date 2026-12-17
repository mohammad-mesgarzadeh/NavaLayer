import type { Metadata } from "next";
import { getLocale, getTranslations } from "next-intl/server";

import { ContactCTA } from "@/features/home/components/contact-cta";
import { ServicesDetails } from "@/features/services/components/services-details";
import { ServicesFaq } from "@/features/services/components/services-faq";
import { ServicesHero } from "@/features/services/components/services-hero";
import { ServicesOverview } from "@/features/services/components/services-overview";
import { ServicesProcess } from "@/features/services/components/services-process";
import { ServicesStack } from "@/features/services/components/services-stack";
import { getServicesPageContent } from "@/features/services/lib/services-content";
import { buildMetadata } from "@/lib/metadata";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  const t = await getTranslations({ locale, namespace: "Metadata.pages.services" });

  return buildMetadata({
    locale,
    title: t("title"),
    description: t("description"),
    path: "/services",
  });
}

export default async function ServicesPage() {
  const content = await getServicesPageContent();

  return (
    <>
      <ServicesHero content={content.hero} count={content.services.length} />
      <ServicesOverview content={content.overview} services={content.services} />
      <ServicesDetails content={content.details} services={content.services} />
      <ServicesProcess content={content.process} />
      <ServicesStack content={content.stack} />
      <ServicesFaq content={content.faq} />
      <ContactCTA index="06" showSecondary={false} />
    </>
  );
}
