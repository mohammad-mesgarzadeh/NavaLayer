"use client";

import { useTranslations } from "next-intl";
import { useState } from "react";

import {
  availableProjectCategories,
  projects,
  type Project,
  type ProjectCategoryId,
} from "@/data/projects";
import { cn } from "@/lib/utils";

import { ProjectCardView } from "./project-card-view";

type FilterValue = "all" | ProjectCategoryId;

interface ArchiveLayout {
  layout: "vertical" | "horizontal" | "horizontal-reverse";
  spanClassName: string;
  mediaClassName: string;
  emphasis: boolean;
}

function getArchiveLayout(index: number, total: number): ArchiveLayout {
  if (index === 0) {
    return {
      layout: "horizontal",
      spanClassName: "lg:col-span-12",
      mediaClassName: "lg:aspect-[16/9]",
      emphasis: true,
    };
  }

  if (index === 1) {
    if (total === 2) {
      return {
        layout: "horizontal-reverse",
        spanClassName: "lg:col-span-12",
        mediaClassName: "lg:aspect-[16/9]",
        emphasis: false,
      };
    }

    return {
      layout: "vertical",
      spanClassName: "lg:col-span-7",
      mediaClassName: "lg:aspect-[16/10]",
      emphasis: false,
    };
  }

  if (index === 2) {
    return {
      layout: "vertical",
      spanClassName: "lg:col-span-5 lg:mt-24",
      mediaClassName: "lg:aspect-[4/5]",
      emphasis: false,
    };
  }

  if (index === 3 && total === 4) {
    return {
      layout: "horizontal-reverse",
      spanClassName: "lg:col-span-12",
      mediaClassName: "lg:aspect-[16/9]",
      emphasis: false,
    };
  }

  return {
    layout: "vertical",
    spanClassName: "lg:col-span-6",
    mediaClassName: "lg:aspect-[4/3]",
    emphasis: false,
  };
}

const filterValues: readonly FilterValue[] = ["all", ...availableProjectCategories];

function matchesFilter(project: Project, filter: FilterValue): boolean {
  return filter === "all" || project.categoryId === filter;
}

function countProjects(filter: FilterValue): number {
  return projects.filter((project) => matchesFilter(project, filter)).length;
}

export function PortfolioGallery() {
  const t = useTranslations("Pages.work");
  const tp = useTranslations("Projects");
  const tc = useTranslations("Common");
  const [activeFilter, setActiveFilter] = useState<FilterValue>("all");

  const filteredProjects = projects.filter((project) => matchesFilter(project, activeFilter));

  return (
    <>
      <div className="mt-10 border-y border-border py-4 sm:mt-12">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-4">
            <span className="type-caption hidden text-muted/60 lg:inline">
              {t("filters.label")}
            </span>
            <div
              role="group"
              aria-label={t("filters.groupLabel")}
              className="flex flex-wrap items-center gap-2"
            >
              {filterValues.map((filterValue) => {
                const active = filterValue === activeFilter;
                const countForFilter = countProjects(filterValue);

                return (
                  <button
                    key={filterValue}
                    type="button"
                    aria-pressed={active}
                    aria-controls="portfolio-grid"
                    onClick={() => setActiveFilter(filterValue)}
                    className={cn(
                      "group inline-flex min-h-11 items-center gap-2 rounded-full border px-4 py-2 text-[0.8125rem] font-medium transition-[color,background-color,border-color,box-shadow] duration-200 ease-editorial",
                      active
                        ? "border-accent bg-accent text-background shadow-[0_0_24px_-10px_rgb(198_245_106/0.75)]"
                        : "border-border-strong bg-surface/40 text-muted hover:border-accent/50 hover:text-foreground",
                    )}
                  >
                    <span>{t(`filters.categories.${filterValue}`)}</span>
                    <span
                      aria-hidden="true"
                      className={cn(
                        "type-caption text-[0.6875rem] tabular-nums",
                        active ? "text-background/70" : "text-muted/60",
                      )}
                    >
                      {String(countForFilter).padStart(2, "0")}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <p
            aria-live="polite"
            aria-atomic="true"
            data-testid="portfolio-result-count"
            className="type-caption text-muted tabular-nums lg:ps-6 lg:text-end"
          >
            {t("filters.resultCount", { shown: filteredProjects.length, total: projects.length })}
          </p>
        </div>
      </div>

      {filteredProjects.length > 0 ? (
        <div
          id="portfolio-grid"
          className="mt-12 grid gap-x-6 gap-y-14 sm:mt-16 lg:grid-cols-12 lg:gap-x-8 lg:gap-y-24"
        >
          {filteredProjects.map((project, index) => {
            const layout = getArchiveLayout(index, filteredProjects.length);

            return (
              <div
                key={`${activeFilter}-${project.slug}`}
                className={cn("animate-enter", layout.spanClassName)}
                style={{ animationDelay: `${Math.min(index, 3) * 55}ms` }}
              >
                <ProjectCardView
                  project={project}
                  layout={layout.layout}
                  mediaClassName={layout.mediaClassName}
                  emphasis={layout.emphasis}
                  showStack
                  content={{
                    title: tp(`items.${project.slug}.title`),
                    category: tp(`items.${project.slug}.category`),
                    summary: tp(`items.${project.slug}.summary`),
                    placeholderBadge: tp("placeholderBadge"),
                    viewProject: tc("viewProject"),
                    stackLabel: tp("stackLabel"),
                  }}
                />
              </div>
            );
          })}
        </div>
      ) : (
        <p
          id="portfolio-grid"
          role="status"
          className="type-body mt-12 rounded-card border border-dashed border-border-strong bg-surface/40 p-8 text-muted"
        >
          {t("filters.empty")}
        </p>
      )}
    </>
  );
}
