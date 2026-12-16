import type { Metadata } from "next";
import { getLocale, getTranslations } from "next-intl/server";

import { PageHeader } from "@/components/shared/page-header";
import { PlaceholderNotice } from "@/components/shared/placeholder-notice";
import { Section } from "@/components/ui/section";
import { projects } from "@/data/projects";
import { ProjectGrid } from "@/features/portfolio/components/project-grid";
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

export default async function WorkPage() {
  const t = await getTranslations("Pages.work");

  return (
    <>
      <PageHeader eyebrow={t("eyebrow")} title={t("title")} description={t("description")}>
        <PlaceholderNotice className="max-w-2xl">{t("placeholderNotice")}</PlaceholderNotice>
      </PageHeader>

      <Section>
        <ProjectGrid projects={projects} />
      </Section>
    </>
  );
}
