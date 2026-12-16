import { ArrowRight } from "lucide-react";
import { getTranslations } from "next-intl/server";

import { Button } from "@/components/ui/button";
import { Section } from "@/components/ui/section";
import { SectionHeading } from "@/components/ui/section-heading";
import { featuredProjects } from "@/data/projects";
import { Link } from "@/i18n/navigation";

import { ProjectGrid } from "../../portfolio/components/project-grid";

export async function SelectedWorks() {
  const t = await getTranslations("Home");

  return (
    <Section id="selected-works" aria-labelledby="selected-works-title">
      <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between sm:gap-10">
        <SectionHeading
          id="selected-works-title"
          eyebrow={t("selectedWorks.eyebrow")}
          title={t("selectedWorks.title")}
          description={t("selectedWorks.description")}
        />
        <Button asChild variant="outline" className="shrink-0 self-start sm:self-auto">
          <Link href="/work">
            {t("selectedWorks.viewAll")}
            <ArrowRight
              aria-hidden="true"
              className="transition-transform duration-300 ease-editorial group-hover:translate-x-0.5 rtl:rotate-180 rtl:group-hover:-translate-x-0.5"
            />
          </Link>
        </Button>
      </div>

      <ProjectGrid
        projects={featuredProjects}
        variant="featured"
        className="mt-12 sm:mt-16 lg:mt-20"
      />
    </Section>
  );
}
