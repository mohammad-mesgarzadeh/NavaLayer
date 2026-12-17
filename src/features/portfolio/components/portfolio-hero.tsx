import { ArrowDown } from "lucide-react";
import { getTranslations } from "next-intl/server";

import { PlaceholderNotice } from "@/components/shared/placeholder-notice";
import { ProjectVisual } from "@/components/shared/project-visual";
import { Button } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { projects } from "@/data/projects";

function formatRange(count: number): string {
  if (count <= 1) {
    return "01";
  }
  return `01 — ${String(count).padStart(2, "0")}`;
}

export async function PortfolioHero() {
  const t = await getTranslations("Pages.work");
  const count = projects.length;
  const range = formatRange(count);
  const [frontProject, secondProject, thirdProject] = projects;

  return (
    <section
      aria-labelledby="portfolio-title"
      className="relative isolate overflow-hidden border-b border-border/70"
    >
      <div
        aria-hidden="true"
        className="bg-editorial-grid pointer-events-none absolute inset-0 [mask-image:linear-gradient(to_bottom,black,transparent_88%)] opacity-55"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 end-[39%] hidden w-px bg-border/60 lg:block"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -end-24 top-20 hidden size-[26rem] rounded-full border border-border/50 lg:block"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute end-[14%] top-36 hidden size-1.5 rounded-full bg-accent lg:block"
      />

      <Container className="relative grid gap-14 pt-12 pb-14 sm:pt-16 sm:pb-16 lg:grid-cols-12 lg:items-center lg:gap-10 lg:pt-20 lg:pb-20">
        <div className="flex flex-col items-start lg:col-span-7">
          <div className="animate-enter flex w-full max-w-2xl items-center gap-4">
            <p className="type-eyebrow text-accent">
              <span aria-hidden="true" className="h-px w-7 bg-accent/70" />
              {t("eyebrow")}
            </p>
            <span aria-hidden="true" className="hidden h-px flex-1 bg-border sm:block" />
            <span
              aria-hidden="true"
              dir="ltr"
              className="type-caption hidden text-muted/80 tabular-nums sm:inline"
            >
              {range}
            </span>
          </div>

          <h1
            id="portfolio-title"
            className="type-h1 animate-enter mt-7 max-w-3xl text-foreground"
            style={{ animationDelay: "80ms" }}
          >
            <span className="block">{t("titleLine1")}</span>{" "}
            <span className="block text-accent">{t("titleLine2")}</span>
          </h1>

          <div
            className="animate-enter mt-7 max-w-[35rem] border-s-2 border-accent/60 ps-5"
            style={{ animationDelay: "160ms" }}
          >
            <p className="type-lead text-muted">{t("description")}</p>
          </div>

          <div
            className="animate-enter mt-8 flex flex-wrap items-center gap-x-5 gap-y-4"
            style={{ animationDelay: "240ms" }}
          >
            <Button asChild variant="outline">
              <a href="#portfolio">
                {t("browseCta")}
                <ArrowDown
                  aria-hidden="true"
                  className="transition-transform duration-300 ease-editorial group-hover:translate-y-0.5"
                />
              </a>
            </Button>
            <p className="type-caption flex items-center gap-2.5 text-muted">
              <span aria-hidden="true" className="size-1.5 rounded-full bg-accent-secondary" />
              {t("projectCount", { count })}
            </p>
          </div>

          <div className="animate-enter mt-8 w-full max-w-xl" style={{ animationDelay: "300ms" }}>
            <PlaceholderNotice className="border-border-strong/70 bg-background/30">
              {t("placeholderNotice")}
            </PlaceholderNotice>
          </div>
        </div>

        <div
          className="animate-enter-scale relative lg:col-span-5"
          style={{ animationDelay: "180ms" }}
        >
          <figure className="group relative mx-auto w-full max-w-[31rem]">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -inset-3 hidden rounded-[2.25rem] border border-border/50 lg:block"
            />

            <div
              role="img"
              aria-label={t("visualAriaLabel")}
              className="relative aspect-[4/5] overflow-hidden rounded-panel border border-border bg-surface shadow-card transition-[border-color,transform] duration-500 ease-editorial group-hover:-translate-y-1 group-hover:border-border-strong sm:aspect-square lg:aspect-[4/5]"
            >
              <div aria-hidden="true" className="bg-editorial-grid absolute inset-0 opacity-70" />

              <div
                aria-hidden="true"
                className="absolute inset-x-0 top-0 z-20 flex h-14 items-center justify-between gap-3 border-b border-border/70 bg-background/70 px-5"
              >
                <span className="type-caption text-muted">{t("visualEyebrow")}</span>
                <span className="flex items-center gap-1.5">
                  <span className="size-1.5 rounded-full bg-accent" />
                  <span className="size-1.5 rounded-full bg-accent-secondary" />
                  <span className="size-1.5 rounded-full bg-foreground/20" />
                </span>
              </div>

              <div
                aria-hidden="true"
                className="absolute inset-0 flex items-center justify-center px-6 pt-16 pb-16"
              >
                <div className="relative h-full max-h-[25rem] w-full max-w-[21rem]">
                  <div className="animate-orbit absolute end-0 top-0 size-[8.5rem] rounded-full border border-dashed border-accent/35">
                    <span className="absolute end-0 top-0 size-2 rounded-full bg-accent" />
                  </div>
                  <span className="absolute start-0 bottom-1 size-2 rounded-full bg-accent-secondary" />

                  {secondProject ? (
                    <div className="absolute start-0 top-[10%] h-[58%] w-[58%] -rotate-[7deg] overflow-hidden rounded-[1.4rem] border border-border-strong bg-background shadow-card transition-transform duration-700 ease-editorial group-hover:-rotate-[5deg]">
                      <ProjectVisual variant={secondProject.visual} accent={secondProject.accent} />
                      <span className="type-caption absolute start-3 top-3 rounded-full border border-border/80 bg-background/85 px-2.5 py-1 text-muted tabular-nums">
                        {secondProject.index}
                      </span>
                    </div>
                  ) : null}

                  {thirdProject ? (
                    <div className="absolute end-0 top-[2%] h-[54%] w-[55%] rotate-[6deg] overflow-hidden rounded-[1.4rem] border border-border-strong bg-background shadow-card transition-transform duration-700 ease-editorial group-hover:rotate-[4deg]">
                      <ProjectVisual variant={thirdProject.visual} accent={thirdProject.accent} />
                      <span className="type-caption absolute end-3 top-3 rounded-full border border-border/80 bg-background/85 px-2.5 py-1 text-muted tabular-nums">
                        {thirdProject.index}
                      </span>
                    </div>
                  ) : null}

                  {frontProject ? (
                    <div className="absolute start-1/2 bottom-[4%] h-[62%] w-[64%] -translate-x-1/2 overflow-hidden rounded-[1.5rem] border border-accent/35 bg-background shadow-card transition-transform duration-700 ease-editorial group-hover:-translate-y-1.5 rtl:translate-x-1/2">
                      <ProjectVisual variant={frontProject.visual} accent={frontProject.accent} />
                      <span className="type-caption absolute start-3 top-3 rounded-full border border-accent/40 bg-background/85 px-2.5 py-1 text-accent tabular-nums">
                        {frontProject.index}
                      </span>
                    </div>
                  ) : null}

                  <span className="absolute start-0 bottom-0 size-3 border-s border-b border-accent/50" />
                  <span className="absolute end-0 bottom-0 size-3 border-e border-b border-accent-secondary/50" />
                </div>
              </div>

              <div
                aria-hidden="true"
                className="absolute inset-x-0 bottom-0 z-20 flex h-14 items-center justify-between gap-3 border-t border-border/70 bg-background/70 px-5"
              >
                <span dir="ltr" className="type-caption text-muted/80 tabular-nums">
                  {range}
                </span>
                <span className="flex items-center gap-2">
                  <span className="h-px w-10 bg-border-strong" />
                  <span className="size-1.5 rounded-full bg-accent" />
                </span>
              </div>
            </div>

            <figcaption className="type-small mt-4 flex items-center justify-between gap-4 px-1 text-muted">
              <span>{t("visualCaption")}</span>
              <span aria-hidden="true" className="hidden h-px flex-1 bg-border sm:block" />
              <span className="type-caption shrink-0 text-accent-secondary">N/L</span>
            </figcaption>
          </figure>
        </div>
      </Container>
    </section>
  );
}
