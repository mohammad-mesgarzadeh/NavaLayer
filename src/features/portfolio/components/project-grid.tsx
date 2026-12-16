import { Reveal } from "@/components/shared/reveal";
import type { Project } from "@/data/projects";
import { cn } from "@/lib/utils";

import { ProjectCard } from "./project-card";

interface ProjectGridProps {
  projects: readonly Project[];
  variant?: "default" | "featured";
  className?: string;
}

export function ProjectGrid({ projects, variant = "default", className }: ProjectGridProps) {
  if (variant === "featured") {
    return (
      <div
        className={cn("grid gap-x-6 gap-y-14 lg:grid-cols-12 lg:gap-x-8 lg:gap-y-24", className)}
      >
        {projects.map((project, index) => {
          if (index === 0) {
            return (
              <Reveal key={project.slug} className="lg:col-span-7">
                <ProjectCard project={project} />
              </Reveal>
            );
          }

          if (index === 1) {
            return (
              <Reveal key={project.slug} delay={0.08} className="lg:col-span-5 lg:mt-24">
                <ProjectCard project={project} mediaClassName="lg:aspect-[4/5]" />
              </Reveal>
            );
          }

          return (
            <Reveal key={project.slug} delay={0.05} className="lg:col-span-12">
              <ProjectCard
                project={project}
                layout="horizontal"
                mediaClassName="lg:aspect-[16/10]"
              />
            </Reveal>
          );
        })}
      </div>
    );
  }

  return (
    <div className={cn("grid gap-6 sm:grid-cols-2 lg:gap-8", className)}>
      {projects.map((project, index) => (
        <Reveal key={project.slug} delay={(index % 2) * 0.08} className="h-full">
          <ProjectCard project={project} />
        </Reveal>
      ))}
    </div>
  );
}
