import { ArrowRight } from "lucide-react";

import { Reveal } from "@/components/shared/reveal";
import { Section } from "@/components/ui/section";
import { SectionHeading } from "@/components/ui/section-heading";
import { serviceIcons } from "@/features/services/lib/service-icons";
import type {
  ServiceContentItem,
  ServicesOverviewContent,
} from "@/features/services/lib/services-content";
import { cn } from "@/lib/utils";

interface ServicesOverviewProps {
  content: ServicesOverviewContent;
  services: readonly ServiceContentItem[];
}

const tileSpans = [
  "lg:col-span-7",
  "lg:col-span-5",
  "lg:col-span-5",
  "lg:col-span-7",
  "lg:col-span-12",
] as const;

export function ServicesOverview({ content, services }: ServicesOverviewProps) {
  return (
    <Section id="services-overview" aria-labelledby="services-overview-title">
      <SectionHeading
        id="services-overview-title"
        index={content.meta.index}
        eyebrow={content.meta.eyebrow}
        title={content.meta.title}
        description={content.meta.description}
        className="max-w-3xl"
      />

      <div className="mt-12 grid gap-x-8 gap-y-10 sm:mt-16 lg:grid-cols-12 lg:gap-x-10 lg:gap-y-12">
        {services.map((service, index) => {
          const Icon = serviceIcons[service.id];
          const span = tileSpans[index] ?? "lg:col-span-6";
          const isFullWidth = span === "lg:col-span-12";

          return (
            <Reveal key={service.id} delay={(index % 3) * 0.06} className={cn("h-full", span)}>
              <article
                className={cn(
                  "group relative flex h-full flex-col border-t border-border-strong/70 pt-6 transition-colors duration-300 hover:border-accent/60",
                  isFullWidth && "lg:grid lg:grid-cols-12 lg:items-end lg:gap-x-10",
                )}
              >
                <div className={cn(isFullWidth && "lg:col-span-9")}>
                  <div className="flex items-center justify-between gap-4">
                    <div className="flex items-center gap-3">
                      <span className="grid size-11 shrink-0 place-items-center rounded-full border border-border-strong bg-surface/60 text-accent transition-[border-color,background-color,transform] duration-300 ease-editorial group-hover:-rotate-6 group-hover:border-accent/50 group-hover:bg-accent/10">
                        <Icon aria-hidden="true" className="size-4" />
                      </span>
                      <span aria-hidden="true" className="type-caption text-muted/50 tabular-nums">
                        {service.index}
                      </span>
                    </div>
                    <span
                      aria-hidden="true"
                      className={cn(
                        "size-1.5 rounded-full",
                        index % 2 === 0 ? "bg-accent" : "bg-accent-secondary",
                      )}
                    />
                  </div>

                  <h3 className="type-h3 mt-7 text-foreground">{service.title}</h3>
                  <p className="type-body mt-3 max-w-xl text-muted">{service.description}</p>
                </div>

                <div
                  className={cn(
                    "mt-7 flex",
                    isFullWidth
                      ? "items-end lg:col-span-3 lg:mt-0 lg:justify-end lg:pb-1"
                      : "flex-1 items-end",
                  )}
                >
                  <a
                    href={`#service-${service.id}`}
                    aria-label={`${content.linkLabel}: ${service.title}`}
                    className="type-small inline-flex min-h-11 items-center gap-2 font-medium text-accent transition-colors duration-200 hover:text-foreground"
                  >
                    {content.linkLabel}
                    <ArrowRight
                      aria-hidden="true"
                      className="size-4 transition-transform duration-300 ease-editorial group-hover:translate-x-0.5 rtl:rotate-180 rtl:group-hover:-translate-x-0.5"
                    />
                  </a>
                </div>

                <span
                  aria-hidden="true"
                  className="absolute start-0 -top-px h-px w-0 bg-accent transition-[width] duration-500 ease-editorial group-hover:w-full"
                />
              </article>
            </Reveal>
          );
        })}
      </div>
    </Section>
  );
}
