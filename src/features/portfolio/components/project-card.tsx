import { ArrowUpRight } from "lucide-react";
import { getTranslations } from "next-intl/server";

import { ProjectVisual } from "@/components/shared/project-visual";
import { Badge } from "@/components/ui/badge";
import type { Project } from "@/data/projects";
import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/utils";

interface ProjectCardProps {
  project: Project;
  layout?: "vertical" | "horizontal";
  mediaClassName?: string;
  className?: string;
}

export async function ProjectCard({
  project,
  layout = "vertical",
  mediaClassName,
  className,
}: ProjectCardProps) {
  const t = await getTranslations("Projects");
  const tc = await getTranslations("Common");
  const slug = project.slug;
  const isHorizontal = layout === "horizontal";

  const title = t(`items.${slug}.title`);
  const category = t(`items.${slug}.category`);
  const summary = t(`items.${slug}.summary`);

  return (
    <article className={cn("group relative h-full", className)}>
      <Link
        href={`/projects/${slug}`}
        className={cn(
          "flex h-full flex-col gap-5 rounded-card focus-visible:outline-offset-4",
          isHorizontal && "lg:flex-row lg:items-stretch lg:gap-10",
        )}
      >
        <div
          className={cn(
            "relative overflow-hidden rounded-card border border-border bg-surface transition-colors duration-500 ease-editorial group-hover:border-border-strong",
            isHorizontal && "lg:w-[58%] lg:shrink-0 lg:self-stretch",
          )}
        >
          <div
            className={cn(
              "aspect-[4/3] w-full overflow-hidden",
              mediaClassName,
              isHorizontal && "lg:aspect-[16/10]",
            )}
          >
            <div className="h-full w-full transition-transform duration-700 ease-editorial group-hover:scale-[1.04]">
              <ProjectVisual variant={project.visual} accent={project.accent} />
            </div>
          </div>

          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 rounded-card ring-1 ring-foreground/5 ring-inset"
          />

          <div className="absolute inset-x-4 top-4 flex items-center justify-between gap-3">
            <Badge variant="muted" className="border-border/80 bg-background/80">
              {t("placeholderBadge")}
            </Badge>
            <span className="type-caption rounded-full border border-border/80 bg-background/80 px-2.5 py-1 text-muted tabular-nums">
              {project.index}
            </span>
          </div>
        </div>

        <div
          className={cn(
            "flex flex-1 flex-col",
            isHorizontal && "lg:justify-center lg:py-6 lg:pe-4",
          )}
        >
          <div className="flex items-center gap-3 border-b border-border/70 pb-3">
            <p className="type-caption text-muted">{category}</p>
            <span
              aria-hidden="true"
              className="ms-auto h-px w-8 bg-border-strong transition-[width,background-color] duration-500 ease-editorial group-hover:w-12 group-hover:bg-accent"
            />
          </div>

          <h3 className="type-h3 mt-5 text-foreground transition-colors duration-300 group-hover:text-accent">
            {title}
          </h3>

          <p className="type-body mt-3 line-clamp-3 max-w-xl text-muted">{summary}</p>

          <div className="mt-6 flex items-center justify-between gap-4">
            <span className="type-small font-medium text-foreground/85 transition-colors duration-300 group-hover:text-accent">
              {tc("viewProject")}
            </span>
            <span
              aria-hidden="true"
              className="grid size-10 shrink-0 place-items-center rounded-full border border-border-strong text-foreground transition-[background-color,border-color,color] duration-300 group-hover:border-accent group-hover:bg-accent group-hover:text-background"
            >
              <ArrowUpRight className="size-4 transition-transform duration-300 ease-editorial group-hover:translate-x-0.5 group-hover:-translate-y-0.5 rtl:-scale-x-100 rtl:group-hover:-translate-x-0.5" />
            </span>
          </div>
        </div>
      </Link>
    </article>
  );
}
