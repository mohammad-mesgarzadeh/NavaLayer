import type { Metadata } from "next";
import { getLocale, getTranslations } from "next-intl/server";

import { AboutHero } from "@/features/about/components/about-hero";
import { AboutIntro } from "@/features/about/components/about-intro";
import { AboutPrinciples } from "@/features/about/components/about-principles";
import { AboutSkills } from "@/features/about/components/about-skills";
import { AboutTools } from "@/features/about/components/about-tools";
import { getAboutPageContent } from "@/features/about/lib/about-content";
import { ContactCTA } from "@/features/home/components/contact-cta";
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
  const content = await getAboutPageContent();

  return (
    <>
      <AboutHero content={content.hero} />
      <AboutIntro content={content.intro} />
      <AboutSkills content={content.skills} />
      <AboutPrinciples content={content.principles} />
      <AboutTools content={content.tools} />
      <ContactCTA index="05" />
    </>
  );
}
