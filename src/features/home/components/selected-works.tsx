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
    <Section id="selected-works" aria-labelledby="selected-works-title" className="overflow-hidden">
      <div className="flex flex-col gap-7 border-b border-border pb-10 lg:flex-row lg:items-end lg:justify-between lg:gap-16 lg:pb-12">
        <SectionHeading
          id="selected-works-title"
          index="01"
          eyebrow={t("selectedWorks.eyebrow")}
          title={t("selectedWorks.title")}
          description={t("selectedWorks.description")}
          className="max-w-3xl"
        />
        <div className="flex shrink-0 flex-col items-start gap-4 lg:items-end">
          <span aria-hidden="true" className="hidden h-px w-24 bg-border-strong lg:block" />
          <Button asChild variant="outline" className="self-start lg:self-auto">
            <Link href="/work">
              {t("selectedWorks.viewAll")}
              <ArrowRight
                aria-hidden="true"
                className="transition-transform duration-300 ease-editorial group-hover:translate-x-0.5 rtl:rotate-180 rtl:group-hover:-translate-x-0.5"
              />
            </Link>
          </Button>
        </div>
      </div>

      <ProjectGrid
        projects={featuredProjects}
        variant="featured"
        className="mt-12 sm:mt-16 lg:mt-20"
      />
    </Section>
  );
}
