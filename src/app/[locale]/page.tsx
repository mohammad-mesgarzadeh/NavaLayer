import type { Metadata } from "next";
import { getLocale, getTranslations } from "next-intl/server";

import { AboutSection } from "@/features/home/components/about-section";
import { HomeContactSection } from "@/features/home/components/home-contact-section";
import { HomeExperience } from "@/features/home/components/home-experience";
import { HeroSection } from "@/features/home/components/hero-section";
import { SelectedWorks } from "@/features/home/components/selected-works";
import { ServicesSection } from "@/features/home/components/services-section";
import { WorkflowSection } from "@/features/home/components/workflow-section";
import { buildMetadata } from "@/lib/metadata";
import "@/features/home/home.css";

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

export default async function HomePage() {
  const t = await getTranslations("Home.journey");
  const chapters = [
    { id: "introduction", label: t("introduction"), index: "01" },
    { id: "about", label: t("philosophy"), index: "02" },
    { id: "services", label: t("services"), index: "03" },
    { id: "selected-works", label: t("work"), index: "04" },
    { id: "workflow", label: t("process"), index: "05" },
    { id: "home-contact", label: t("contact"), index: "06" },
  ];

  return (
    <HomeExperience chapters={chapters} navigationLabel={t("navigationLabel")}>
      <HeroSection />
      <AboutSection />
      <ServicesSection />
      <SelectedWorks />
      <WorkflowSection />
      <HomeContactSection />
    </HomeExperience>
  );
}
