import { ArrowLeft } from "lucide-react";

import { PlaceholderNotice } from "@/components/shared/placeholder-notice";
import { ProjectVisual } from "@/components/shared/project-visual";
import { Badge } from "@/components/ui/badge";
import { Container } from "@/components/ui/container";
import type { CaseStudyHeroContent } from "@/features/portfolio/lib/case-study-content";
import { Link } from "@/i18n/navigation";

interface CaseStudyHeroProps {
  content: CaseStudyHeroContent;
}

export function CaseStudyHero({ content }: CaseStudyHeroProps) {
  return (
    <header className="relative isolate overflow-hidden border-b border-border">
      <div
        aria-hidden="true"
        className="bg-editorial-grid pointer-events-none absolute inset-0 [mask-image:linear-gradient(to_bottom,black,transparent_92%)] opacity-55"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -end-24 top-24 hidden size-[24rem] rounded-full border border-border/50 lg:block"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute end-[16%] top-40 hidden size-1.5 rounded-full bg-accent lg:block"
      />

      <Container className="relative pt-10 pb-12 sm:pt-14 sm:pb-16 lg:pt-16 lg:pb-20">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <Link
            href="/work"
            className="type-small inline-flex items-center gap-2 rounded-full text-muted transition-colors duration-200 hover:text-foreground"
          >
            <ArrowLeft aria-hidden="true" className="size-4 rtl:rotate-180" />
            {content.backToWorkLabel}
          </Link>

          <div className="flex flex-wrap items-center gap-3">
            {content.placeholderBadge ? (
              <Badge variant="accent">{content.placeholderBadge}</Badge>
            ) : null}
            <span aria-hidden="true" className="hidden h-px w-8 bg-border-strong sm:block" />
            <span className="type-caption text-muted/70">{content.caseStudyLabel}</span>
            <span dir="ltr" className="type-caption text-muted/60 tabular-nums">
              {content.index}
            </span>
          </div>
        </div>

        <div className="mt-10 grid gap-10 lg:mt-12 lg:grid-cols-12 lg:items-end lg:gap-8">
          <div className="lg:col-span-8">
            <p className="type-eyebrow animate-enter text-accent">
              <span aria-hidden="true" className="h-px w-7 bg-accent/70" />
              {content.category}
            </p>

            <h1
              id="case-study-title"
              className="type-h1 animate-enter mt-5 max-w-4xl text-foreground"
              style={{ animationDelay: "60ms" }}
            >
              {content.title}
            </h1>

            <p
              className="type-lead animate-enter mt-6 max-w-2xl text-muted"
              style={{ animationDelay: "120ms" }}
            >
              {content.summary}
            </p>

            {content.placeholderNotice ? (
              <div className="animate-enter mt-8 max-w-2xl" style={{ animationDelay: "180ms" }}>
                <PlaceholderNotice className="border-border-strong/70 bg-background/30">
                  {content.placeholderNotice}
                </PlaceholderNotice>
              </div>
            ) : null}
          </div>

          <aside className="animate-enter lg:col-span-4 lg:border-s lg:border-border lg:ps-8">
            <dl className="flex flex-col gap-5">
              <div className="flex flex-col gap-1.5">
                <dt className="type-caption text-muted/70">{content.categoryLabel}</dt>
                <dd className="type-body text-foreground/90">{content.category}</dd>
              </div>
              {content.year ? (
                <div className="flex flex-col gap-1.5">
                  <dt className="type-caption text-muted/70">{content.yearLabel}</dt>
                  <dd dir="ltr" className="type-body text-start text-foreground/90 tabular-nums">
                    {content.year}
                  </dd>
                </div>
              ) : null}
            </dl>

            <div className="mt-7 border-t border-border pt-6">
              <h2 className="type-caption text-muted/70">{content.technologiesLabel}</h2>
              <ul className="mt-3 flex flex-wrap gap-2">
                {content.technologies.map((item) => (
                  <li key={item}>
                    <Badge
                      variant="outline"
                      dir="ltr"
                      className="tracking-normal text-foreground/80 normal-case"
                    >
                      {item}
                    </Badge>
                  </li>
                ))}
              </ul>
            </div>
          </aside>
        </div>

        <figure
          className="animate-enter-scale group mt-12 sm:mt-16"
          style={{ animationDelay: "180ms" }}
        >
          <div className="relative overflow-hidden rounded-panel border border-border bg-surface shadow-card transition-colors duration-500 ease-editorial group-hover:border-border-strong">
            <div
              role="img"
              aria-label={content.visualAlt}
              className="aspect-[4/3] w-full overflow-hidden sm:aspect-[16/9]"
            >
              <div className="h-full w-full transition-transform duration-700 ease-editorial group-hover:scale-[1.015]">
                <ProjectVisual variant={content.visual} accent={content.accent} />
              </div>
            </div>

            <span
              aria-hidden="true"
              className="pointer-events-none absolute start-0 top-0 size-8 border-s border-t border-accent/50"
            />
            <span
              aria-hidden="true"
              className="pointer-events-none absolute end-0 bottom-0 size-8 border-e border-b border-accent-secondary/50"
            />
            <span
              aria-hidden="true"
              dir="ltr"
              className="type-caption pointer-events-none absolute start-5 top-5 rounded-full border border-border/80 bg-background/80 px-3 py-1 text-muted tabular-nums"
            >
              {content.index} / N/L
            </span>
          </div>

          <figcaption className="type-small mt-4 flex flex-wrap items-center justify-between gap-x-6 gap-y-2 px-1 text-muted">
            <span className="flex items-center gap-2.5">
              <span aria-hidden="true" className="size-1.5 shrink-0 rounded-full bg-accent" />
              {content.visualCaption}
            </span>
            <span className="type-caption text-muted/60">NavaLayer</span>
          </figcaption>
        </figure>
      </Container>
    </header>
  );
}
