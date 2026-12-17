import {
  ClipboardList,
  CodeXml,
  Gauge,
  PenTool,
  Rocket,
  Search,
  type LucideIcon,
} from "lucide-react";

import { Reveal } from "@/components/shared/reveal";
import { Section } from "@/components/ui/section";
import { SectionHeading } from "@/components/ui/section-heading";
import type { ServiceProcessStepId } from "@/data/services";
import type { ServicesProcessContent } from "@/features/services/lib/services-content";

const processIcons: Record<ServiceProcessStepId, LucideIcon> = {
  discovery: Search,
  strategy: ClipboardList,
  design: PenTool,
  development: CodeXml,
  testing: Gauge,
  delivery: Rocket,
};

interface ServicesProcessProps {
  content: ServicesProcessContent;
}

export function ServicesProcess({ content }: ServicesProcessProps) {
  return (
    <Section id="services-process" tone="surface" aria-labelledby="services-process-title">
      <div className="grid gap-10 lg:grid-cols-12 lg:gap-12">
        <Reveal className="lg:col-span-4">
          <SectionHeading
            id="services-process-title"
            index={content.meta.index}
            eyebrow={content.meta.eyebrow}
            title={content.meta.title}
            description={content.meta.description}
            className="max-w-md"
          />
        </Reveal>

        <Reveal delay={0.08} className="lg:col-span-8">
          <ol aria-label={content.listLabel} className="border-t border-border-strong/70">
            {content.items.map((step) => {
              const Icon = processIcons[step.id];

              return (
                <li
                  key={step.id}
                  className="group relative grid grid-cols-[auto_1fr] gap-x-4 gap-y-4 border-b border-border py-6 sm:gap-x-6 lg:py-7"
                >
                  <div className="flex items-center gap-3 sm:gap-4">
                    <span aria-hidden="true" className="type-caption text-muted/80 tabular-nums">
                      {step.index}
                    </span>
                    <span className="grid size-10 place-items-center rounded-full border border-border-strong bg-background/50 text-accent transition-[border-color,background-color,transform] duration-300 ease-editorial group-hover:border-accent/50 group-hover:bg-accent/10">
                      <Icon aria-hidden="true" className="size-4" />
                    </span>
                  </div>

                  <div>
                    <h3 className="type-h3 text-foreground">{step.title}</h3>
                    <p className="type-small mt-2 max-w-2xl text-muted">{step.description}</p>
                  </div>

                  <span
                    aria-hidden="true"
                    className="absolute start-0 -bottom-px h-px w-0 bg-accent transition-[width] duration-500 ease-editorial group-hover:w-20"
                  />
                </li>
              );
            })}
          </ol>
        </Reveal>
      </div>
    </Section>
  );
}
