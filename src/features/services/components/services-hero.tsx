import { ArrowDown, ArrowRight } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import type { ServicesHeroContent } from "@/features/services/lib/services-content";
import { Link } from "@/i18n/navigation";

import { ServicesHeroVisual } from "./services-hero-visual";

interface ServicesHeroProps {
  content: ServicesHeroContent;
  count: number;
}

export function ServicesHero({ content, count }: ServicesHeroProps) {
  const range = count > 1 ? `01 — ${String(count).padStart(2, "0")}` : "01";

  return (
    <section
      id="services-hero"
      aria-labelledby="services-hero-title"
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

      <Container className="relative grid gap-12 pt-10 pb-14 sm:pt-14 sm:pb-16 lg:grid-cols-12 lg:items-center lg:gap-10 lg:pt-16 lg:pb-20">
        <div className="flex flex-col items-start lg:col-span-7">
          <div className="animate-enter flex w-full max-w-2xl items-center gap-4">
            <p className="type-eyebrow text-accent">
              <span aria-hidden="true" className="h-px w-7 bg-accent/70" />
              {content.eyebrow}
            </p>
            <span aria-hidden="true" className="hidden h-px flex-1 bg-border sm:block" />
            <span
              aria-hidden="true"
              dir="ltr"
              className="type-caption hidden text-muted/60 tabular-nums sm:inline"
            >
              {range}
            </span>
          </div>

          <h1
            id="services-hero-title"
            className="animate-enter mt-7 max-w-3xl text-foreground"
            style={{ animationDelay: "70ms" }}
          >
            <span className="type-h1 block">
              <span className="block">{content.headlineLine1}</span>
              <span className="block text-accent">{content.headlineLine2}</span>
            </span>
            <span className="type-statement mt-6 block max-w-2xl text-foreground/85">
              {content.supportingTitle}
            </span>
          </h1>

          <p
            className="type-lead animate-enter mt-6 max-w-[34rem] text-muted"
            style={{ animationDelay: "150ms" }}
          >
            {content.description}
          </p>

          <div
            className="animate-enter mt-8 flex flex-wrap items-center gap-3"
            style={{ animationDelay: "220ms" }}
          >
            <Button asChild size="lg">
              <Link href="/contact">
                {content.primaryCta}
                <ArrowRight
                  aria-hidden="true"
                  className="transition-transform duration-300 ease-editorial group-hover:translate-x-0.5 rtl:rotate-180 rtl:group-hover:-translate-x-0.5"
                />
              </Link>
            </Button>
            <Button asChild variant="outline" size="lg">
              <a href="#services-overview">
                {content.secondaryCta}
                <ArrowDown
                  aria-hidden="true"
                  className="transition-transform duration-300 ease-editorial group-hover:translate-y-0.5"
                />
              </a>
            </Button>
          </div>
        </div>

        <div
          className="animate-enter-scale relative lg:col-span-5"
          style={{ animationDelay: "180ms" }}
        >
          <ServicesHeroVisual
            ariaLabel={content.visual.ariaLabel}
            eyebrow={content.visual.eyebrow}
            caption={content.visual.caption}
            layers={content.visual.layers}
            count={count}
          />
        </div>
      </Container>
    </section>
  );
}
