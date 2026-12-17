import { Plus } from "lucide-react";

import { Reveal } from "@/components/shared/reveal";
import { Section } from "@/components/ui/section";
import { SectionHeading } from "@/components/ui/section-heading";
import type { ServicesFaqContent } from "@/features/services/lib/services-content";

interface ServicesFaqProps {
  content: ServicesFaqContent;
}

/**
 * Native disclosure accordion: keyboard operable and fully functional without
 * JavaScript. The shared `name` groups answers so only one stays open.
 */
export function ServicesFaq({ content }: ServicesFaqProps) {
  return (
    <Section id="services-faq" tone="surface" aria-labelledby="services-faq-title">
      <Reveal>
        <SectionHeading
          id="services-faq-title"
          index={content.meta.index}
          eyebrow={content.meta.eyebrow}
          title={content.meta.title}
          description={content.meta.description}
          align="center"
          className="max-w-2xl"
        />
      </Reveal>

      <Reveal delay={0.08} className="mx-auto mt-10 max-w-3xl sm:mt-12">
        <div className="border-t border-border-strong/70">
          {content.items.map((item) => (
            <details key={item.id} name="services-faq" className="group border-b border-border">
              <summary
                role="button"
                className="flex min-h-16 cursor-pointer list-none items-start justify-between gap-5 rounded-xl py-5 text-start transition-colors duration-200 hover:text-accent sm:items-center sm:py-6 [&::-webkit-details-marker]:hidden"
              >
                <span className="flex items-start gap-4 sm:items-center sm:gap-5">
                  <span
                    aria-hidden="true"
                    className="type-caption mt-1 text-muted/50 tabular-nums sm:mt-0"
                  >
                    {item.index}
                  </span>
                  <span className="type-h3 text-foreground transition-colors duration-200 group-open:text-accent group-hover:text-accent">
                    {item.question}
                  </span>
                </span>
                <span
                  aria-hidden="true"
                  className="mt-0.5 grid size-8 shrink-0 place-items-center rounded-full border border-border-strong text-muted transition-[transform,border-color,color] duration-300 ease-editorial group-open:rotate-45 group-open:border-accent/50 group-open:text-accent sm:mt-0"
                >
                  <Plus className="size-4" />
                </span>
              </summary>
              <div className="pb-6 sm:ps-11">
                <p className="type-body max-w-2xl text-muted">{item.answer}</p>
              </div>
            </details>
          ))}
        </div>
      </Reveal>
    </Section>
  );
}
