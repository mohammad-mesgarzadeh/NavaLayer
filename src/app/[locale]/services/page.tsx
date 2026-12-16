import type { Metadata } from "next";
import { getLocale, getTranslations } from "next-intl/server";

import { PageHeader } from "@/components/shared/page-header";
import { Section } from "@/components/ui/section";
import { services } from "@/data/services";
import { ContactCTA } from "@/features/home/components/contact-cta";
import { ServicesGrid } from "@/features/services/components/services-grid";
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
  const t = await getTranslations("Pages.services");

  return (
    <>
      <PageHeader eyebrow={t("eyebrow")} title={t("title")} description={t("description")} />

      <Section>
        <ServicesGrid services={services} variant="detailed" />
      </Section>

      <ContactCTA />
    </>
  );
}
