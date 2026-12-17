import { ArrowLeft, ArrowRight } from "lucide-react";

import { Section } from "@/components/ui/section";
import type {
  CaseStudyNavigationContent,
  CaseStudyNavigationProject,
} from "@/features/portfolio/lib/case-study-content";
import { Link } from "@/i18n/navigation";

interface ProjectNavigationProps {
  content: CaseStudyNavigationContent;
}

interface NavigationCardProps {
  project: CaseStudyNavigationProject;
  label: string;
  direction: "previous" | "next";
}

function NavigationCard({ project, label, direction }: NavigationCardProps) {
  const Icon = direction === "previous" ? ArrowLeft : ArrowRight;

  return (
    <Link
      href={`/projects/${project.slug}`}
      className="group relative flex h-full flex-col justify-between gap-8 overflow-hidden rounded-panel border border-border bg-surface/40 p-6 transition-[border-color,background-color,transform] duration-500 ease-editorial hover:-translate-y-1 hover:border-accent/45 hover:bg-surface focus-visible:outline-offset-4 sm:p-8"
    >
      <span
        aria-hidden="true"
        dir="ltr"
        className="numeral-outline pointer-events-none absolute -end-2 -bottom-7 font-display text-[5.5rem] leading-none font-semibold select-none"
      >
        {project.index}
      </span>

      <div className="relative flex items-center justify-between gap-4">
        <span className="type-caption text-muted/80">{label}</span>
        <span
          aria-hidden="true"
          className="grid size-11 shrink-0 place-items-center rounded-full border border-border-strong text-foreground transition-[background-color,border-color,color] duration-300 group-hover:border-accent group-hover:bg-accent group-hover:text-background"
        >
          <Icon className="size-4 rtl:rotate-180" />
        </span>
      </div>

      <div className="relative flex flex-col gap-2">
        <span className="type-h3 text-foreground transition-colors duration-300 ease-editorial group-hover:text-accent">
          {project.title}
        </span>
        <span className="type-caption flex flex-wrap items-center gap-x-2 gap-y-1 text-muted/80">
          <span>{project.category}</span>
          <span aria-hidden="true" className="size-1 rounded-full bg-border-strong" />
          <span dir="ltr" className="tabular-nums">
            {project.index}
          </span>
        </span>
      </div>
    </Link>
  );
}

export function ProjectNavigation({ content }: ProjectNavigationProps) {
  const hasAdjacentProject = Boolean(content.previous || content.next);

  return (
    <Section id="project-navigation" aria-labelledby="project-navigation-title" spacing="compact">
      <div className="flex flex-wrap items-end justify-between gap-5">
        <div>
          <span aria-hidden="true" className="block h-px w-8 bg-accent/70" />
          <h2 id="project-navigation-title" className="type-h2 mt-4 text-foreground">
            {content.eyebrow}
          </h2>
        </div>

        <Link
          href="/work"
          className="type-small group inline-flex items-center gap-2 rounded-full border border-border-strong px-4 py-2.5 text-foreground transition-colors duration-200 hover:border-accent/60 hover:text-accent"
        >
          <ArrowLeft
            aria-hidden="true"
            className="size-4 transition-transform duration-300 ease-editorial group-hover:-translate-x-0.5 rtl:rotate-180 rtl:group-hover:translate-x-0.5"
          />
          {content.backToWorkLabel}
        </Link>
      </div>

      {hasAdjacentProject ? (
        <nav aria-label={content.ariaLabel} className="mt-8 grid gap-4 sm:grid-cols-2 lg:gap-6">
          {content.previous ? (
            <NavigationCard
              project={content.previous}
              label={content.previousLabel}
              direction="previous"
            />
          ) : null}
          {content.next ? (
            <NavigationCard project={content.next} label={content.nextLabel} direction="next" />
          ) : null}
        </nav>
      ) : null}
    </Section>
  );
}
