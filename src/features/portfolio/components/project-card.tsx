import { getTranslations } from "next-intl/server";

import type { Project } from "@/data/projects";

import { ProjectCardView } from "./project-card-view";

interface ProjectCardProps {
  project: Project;
  layout?: "vertical" | "horizontal" | "horizontal-reverse";
  mediaClassName?: string;
  className?: string;
}

/** Server-rendered project card used by the homepage featured grid. */
export async function ProjectCard({
  project,
  layout = "vertical",
  mediaClassName,
  className,
}: ProjectCardProps) {
  const t = await getTranslations("Projects");
  const tc = await getTranslations("Common");
  const slug = project.slug;

  return (
    <ProjectCardView
      project={project}
      layout={layout}
      mediaClassName={mediaClassName}
      className={className}
      content={{
        title: t(`items.${slug}.title`),
        category: t(`items.${slug}.category`),
        summary: t(`items.${slug}.summary`),
        placeholderBadge: t("placeholderBadge"),
        viewProject: tc("viewProject"),
        stackLabel: t("stackLabel"),
      }}
    />
  );
}
