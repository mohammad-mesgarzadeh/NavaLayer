import type { Metadata } from "next";
import { getLocale, getTranslations } from "next-intl/server";

import { ContactCTA } from "@/features/home/components/contact-cta";
import { PortfolioArchive } from "@/features/portfolio/components/portfolio-archive";
import { PortfolioHero } from "@/features/portfolio/components/portfolio-hero";
import { buildMetadata } from "@/lib/metadata";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  const t = await getTranslations({ locale, namespace: "Metadata.pages.work" });

  return buildMetadata({
    locale,
    title: t("title"),
    description: t("description"),
    path: "/work",
  });
}

export default function WorkPage() {
  return (
    <>
      <PortfolioHero />
      <PortfolioArchive />
      <ContactCTA index="02" />
    </>
  );
}
