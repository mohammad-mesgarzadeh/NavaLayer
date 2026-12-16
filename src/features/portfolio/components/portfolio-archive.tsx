import { getTranslations } from "next-intl/server";

import { Section } from "@/components/ui/section";
import { SectionHeading } from "@/components/ui/section-heading";

import { PortfolioGallery } from "./portfolio-gallery";

/** Server-rendered archive shell; only the filterable gallery is interactive. */
export async function PortfolioArchive() {
  const t = await getTranslations("Pages.work");

  return (
    <Section id="portfolio" aria-labelledby="portfolio-heading">
      <SectionHeading
        id="portfolio-heading"
        index={t("archive.index")}
        eyebrow={t("archive.eyebrow")}
        title={t("archive.title")}
        description={t("archive.description")}
        className="max-w-3xl"
      />

      <PortfolioGallery />
    </Section>
  );
}
