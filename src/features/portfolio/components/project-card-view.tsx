import { ArrowUpRight } from "lucide-react";

import { ProjectVisual } from "@/components/shared/project-visual";
import { Badge } from "@/components/ui/badge";
import type { Project } from "@/data/projects";
import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/utils";

export interface ProjectCardContent {
  title: string;
  category: string;
  summary: string;
  placeholderBadge: string;
  viewProject: string;
  stackLabel: string;
}

export interface ProjectCardViewProps {
  project: Project;
  content: ProjectCardContent;
  layout?: "vertical" | "horizontal" | "horizontal-reverse";
  mediaClassName?: string;
  className?: string;
  /** Show the project's stack tags (used on the portfolio archive). */
  showStack?: boolean;
  /** Larger title and summary treatment for the leading archive project. */
  emphasis?: boolean;
}

/**
 * Presentational project card shared by the server-rendered homepage grid and
 * the interactive portfolio archive. Receives resolved copy so it can be
 * rendered in either a Server or Client Component.
 */
export function ProjectCardView({
  project,
  content,
  layout = "vertical",
  mediaClassName,
  className,
  showStack = false,
  emphasis = false,
}: ProjectCardViewProps) {
  const isHorizontal = layout !== "vertical";
  const isReverse = layout === "horizontal-reverse";
  const resolvedMediaClassName = mediaClassName ?? (isHorizontal ? "lg:aspect-[16/10]" : undefined);

  return (
    <article className={cn("group relative h-full", className)}>
      <Link
        href={`/projects/${project.slug}`}
        className={cn(
          "flex h-full flex-col gap-5 rounded-card focus-visible:outline-offset-4",
          isHorizontal &&
            (isReverse
              ? "lg:flex-row-reverse lg:items-stretch lg:gap-10"
              : "lg:flex-row lg:items-stretch lg:gap-10"),
        )}
      >
        <div
          className={cn(
            "relative overflow-hidden rounded-card border border-border bg-surface transition-colors duration-500 ease-editorial group-hover:border-border-strong group-focus-visible:border-border-strong",
            isHorizontal && "lg:w-[58%] lg:shrink-0 lg:self-stretch",
          )}
        >
          <div className={cn("aspect-[4/3] w-full overflow-hidden", resolvedMediaClassName)}>
            <div className="h-full w-full transition-transform duration-700 ease-editorial group-hover:scale-[1.04] group-focus-visible:scale-[1.04]">
              <ProjectVisual variant={project.visual} accent={project.accent} />
            </div>
          </div>

          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 rounded-card ring-1 ring-foreground/5 ring-inset"
          />

          <div className="absolute inset-x-4 top-4 flex items-center justify-between gap-3">
            <Badge variant="muted" className="border-border/80 bg-background/80">
              {content.placeholderBadge}
            </Badge>
            <span className="type-caption rounded-full border border-border/80 bg-background/80 px-2.5 py-1 text-muted tabular-nums transition-colors duration-300 group-hover:border-accent/50 group-focus-visible:border-accent/50">
              {project.index}
            </span>
          </div>
        </div>

        <div
          className={cn(
            "flex flex-1 flex-col",
            isHorizontal &&
              (isReverse
                ? "lg:justify-center lg:py-6 lg:ps-4"
                : "lg:justify-center lg:py-6 lg:pe-4"),
          )}
        >
          <div className="flex items-center gap-3 border-b border-border/70 pb-3">
            <p className="type-caption text-muted">{content.category}</p>
            {project.year ? (
              <span className="type-caption text-muted/80 tabular-nums">{project.year}</span>
            ) : null}
            <span
              aria-hidden="true"
              className="ms-auto h-px w-8 bg-border-strong transition-[width,background-color] duration-500 ease-editorial group-hover:w-12 group-hover:bg-accent group-focus-visible:w-12 group-focus-visible:bg-accent"
            />
          </div>

          <h3
            className={cn(
              "mt-5 text-foreground transition-colors duration-300 group-hover:text-accent group-focus-visible:text-accent",
              emphasis ? "type-h2" : "type-h3",
            )}
          >
            {content.title}
          </h3>

          <p
            className={cn(
              "mt-3 max-w-xl text-muted",
              emphasis ? "type-lead" : "type-body line-clamp-3",
            )}
          >
            {content.summary}
          </p>

          {showStack && project.stack.length > 0 ? (
            <ul
              aria-label={content.stackLabel}
              className={cn("flex flex-wrap gap-2", emphasis ? "mt-6" : "mt-5")}
            >
              {project.stack.map((item) => (
                <li
                  key={item}
                  dir="ltr"
                  className="type-caption rounded-full border border-border/80 bg-background/50 px-2.5 py-1 tracking-normal text-muted normal-case"
                >
                  {item}
                </li>
              ))}
            </ul>
          ) : null}

          <div
            className={cn("flex items-center justify-between gap-4", emphasis ? "mt-8" : "mt-6")}
          >
            <span className="type-small font-medium text-foreground/85 transition-colors duration-300 group-hover:text-accent group-focus-visible:text-accent">
              {content.viewProject}
            </span>
            <span
              aria-hidden="true"
              className="grid size-10 shrink-0 place-items-center rounded-full border border-border-strong text-foreground transition-[background-color,border-color,color] duration-300 group-hover:border-accent group-hover:bg-accent group-hover:text-background group-focus-visible:border-accent group-focus-visible:bg-accent group-focus-visible:text-background"
            >
              <ArrowUpRight className="size-4 transition-transform duration-300 ease-editorial group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-focus-visible:translate-x-0.5 group-focus-visible:-translate-y-0.5 rtl:-scale-x-100 rtl:group-hover:-translate-x-0.5 rtl:group-focus-visible:-translate-x-0.5" />
            </span>
          </div>
        </div>
      </Link>
    </article>
  );
}
