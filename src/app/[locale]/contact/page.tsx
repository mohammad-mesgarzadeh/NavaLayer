import type { Metadata } from "next";
import { getLocale, getTranslations } from "next-intl/server";

import { ContactHero } from "@/features/contact/components/contact-hero";
import { ContactSection } from "@/features/contact/components/contact-section";
import { getContactPageContent } from "@/features/contact/lib/contact-content";
import { buildMetadata } from "@/lib/metadata";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  const t = await getTranslations({ locale, namespace: "Metadata.pages.contact" });

  return buildMetadata({
    locale,
    title: t("title"),
    description: t("description"),
    path: "/contact",
  });
}

export default async function ContactPage() {
  const content = await getContactPageContent();

  return (
    <>
      <ContactHero content={content.hero} />
      <ContactSection content={content.info} />
    </>
  );
}
