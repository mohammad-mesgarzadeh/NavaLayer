import { CodeXml, Info, PenTool, Server, type LucideIcon } from "lucide-react";

import { Reveal } from "@/components/shared/reveal";
import { Badge } from "@/components/ui/badge";
import { Section } from "@/components/ui/section";
import { SectionHeading } from "@/components/ui/section-heading";
import type { ServiceStackCategoryId } from "@/data/services";
import type { ServicesStackContent } from "@/features/services/lib/services-content";
import { cn } from "@/lib/utils";

const stackIcons: Record<ServiceStackCategoryId, LucideIcon> = {
  frontend: CodeXml,
  design: PenTool,
  backend: Server,
};

const stackSpans: Record<ServiceStackCategoryId, string> = {
  frontend: "lg:col-span-5",
  design: "lg:col-span-3",
  backend: "lg:col-span-4",
};

interface ServicesStackProps {
  content: ServicesStackContent;
}

export function ServicesStack({ content }: ServicesStackProps) {
  return (
    <Section id="services-stack" aria-labelledby="services-stack-title">
      <SectionHeading
        id="services-stack-title"
        index={content.meta.index}
        eyebrow={content.meta.eyebrow}
        title={content.meta.title}
        description={content.meta.description}
        className="max-w-3xl"
      />

      <div className="mt-12 grid gap-x-8 gap-y-10 sm:mt-16 lg:grid-cols-12 lg:gap-x-10">
        {content.categories.map((category, index) => {
          const Icon = stackIcons[category.id];

          return (
            <Reveal
              key={category.id}
              delay={(index % 3) * 0.06}
              className={cn("h-full", stackSpans[category.id])}
            >
              <article className="group relative flex h-full flex-col border-t border-border-strong/70 pt-6 transition-colors duration-300 hover:border-accent/50">
                <div className="flex items-center justify-between gap-4">
                  <span
                    className={cn(
                      "grid size-10 place-items-center rounded-full border border-border-strong bg-surface/50 transition-transform duration-300 ease-editorial group-hover:-rotate-6",
                      category.id === "design" ? "text-accent-secondary" : "text-accent",
                    )}
                  >
                    <Icon aria-hidden="true" className="size-4" />
                  </span>
                  <span aria-hidden="true" className="type-caption text-muted/80 tabular-nums">
                    {category.index}
                  </span>
                </div>

                <h3 className="type-h3 mt-6 text-foreground">{category.title}</h3>
                <p className="type-small mt-3 text-muted">{category.description}</p>

                <div className="mt-6 flex flex-1 flex-col justify-end">
                  {category.items?.length ? (
                    <ul className="flex flex-wrap gap-2">
                      {category.items.map((item) => (
                        <li key={item}>
                          <Badge
                            variant="outline"
                            dir="auto"
                            className="tracking-normal text-foreground/85 normal-case"
                          >
                            {item}
                          </Badge>
                        </li>
                      ))}
                    </ul>
                  ) : category.pendingLabel ? (
                    <p
                      role="note"
                      className="type-small flex items-start gap-2.5 rounded-2xl border border-dashed border-border-strong bg-background/30 px-4 py-3 text-muted"
                    >
                      <Info
                        aria-hidden="true"
                        className="mt-0.5 size-4 shrink-0 text-accent-secondary"
                      />
                      <span>{category.pendingLabel}</span>
                    </p>
                  ) : null}
                </div>
              </article>
            </Reveal>
          );
        })}
      </div>

      <Reveal delay={0.12} className="mt-10 sm:mt-12">
        <p className="type-small flex max-w-3xl items-start gap-3 border-t border-border pt-6 text-muted">
          <Info aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-accent" />
          <span>{content.note}</span>
        </p>
      </Reveal>
    </Section>
  );
}
