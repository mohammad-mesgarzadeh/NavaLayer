import type { Metadata } from "next";
import { getLocale, getTranslations } from "next-intl/server";

import { AboutSection } from "@/features/home/components/about-section";
import { ContactCTA } from "@/features/home/components/contact-cta";
import { HeroSection } from "@/features/home/components/hero-section";
import { SelectedWorks } from "@/features/home/components/selected-works";
import { ServicesSection } from "@/features/home/components/services-section";
import { WorkflowSection } from "@/features/home/components/workflow-section";
import { buildMetadata } from "@/lib/metadata";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  const t = await getTranslations({ locale, namespace: "Metadata.pages.home" });

  return buildMetadata({
    locale,
    title: t("title"),
    description: t("description"),
    path: "/",
  });
}

export default function HomePage() {
  return (
    <>
      <HeroSection />
      <SelectedWorks />
      <ServicesSection />
      <WorkflowSection />
      <AboutSection />
      <ContactCTA index="05" />
    </>
  );
}
