import { Section } from "@/components/ui/section";
import { SectionHeading } from "@/components/ui/section-heading";
import type { CaseStudyProcessContent } from "@/features/portfolio/lib/case-study-content";

interface CaseStudyProcessProps {
  content: CaseStudyProcessContent;
}

export function CaseStudyProcess({ content }: CaseStudyProcessProps) {
  const titleId = `${content.id}-title`;

  return (
    <Section id={content.id} aria-labelledby={titleId}>
      <SectionHeading
        id={titleId}
        index={content.index}
        eyebrow={content.eyebrow}
        title={content.title}
        description={content.description}
        badge={content.sampleLabel}
        className="max-w-3xl"
      />

      <ol aria-label={content.listLabel} className="mt-12 border-t border-border sm:mt-14">
        {content.stages.map((stage) => (
          <li
            key={stage.id}
            className="group grid gap-4 border-b border-border py-8 sm:py-10 lg:grid-cols-12 lg:gap-8"
          >
            <div className="flex items-start gap-4 lg:col-span-4">
              <span
                aria-hidden="true"
                dir="ltr"
                className="type-caption pt-1.5 text-muted/80 tabular-nums transition-colors duration-300 group-hover:text-accent"
              >
                {stage.index}
              </span>
              <h3 className="type-h3 text-foreground transition-colors duration-300 ease-editorial group-hover:text-accent">
                {stage.title}
              </h3>
            </div>
            <p className="type-body max-w-2xl text-muted lg:col-span-7 lg:col-start-6">
              {stage.body}
            </p>
          </li>
        ))}
      </ol>
    </Section>
  );
}
