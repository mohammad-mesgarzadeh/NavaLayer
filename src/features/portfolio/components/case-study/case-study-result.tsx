import { ArrowUpRight } from "lucide-react";

import { PlaceholderNotice } from "@/components/shared/placeholder-notice";
import { Button } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { Section } from "@/components/ui/section";
import { SectionHeading } from "@/components/ui/section-heading";
import type { CaseStudyResultContent } from "@/features/portfolio/lib/case-study-content";

interface CaseStudyResultProps {
  content: CaseStudyResultContent;
}

export function CaseStudyResult({ content }: CaseStudyResultProps) {
  const {
    index,
    eyebrow,
    title,
    description,
    sampleLabel,
    deliverables,
    outcomes,
    externalLink,
    emptyNotice,
  } = content;

  return (
    <Section
      id="result"
      aria-labelledby="result-title"
      tone="surface"
      className="overflow-hidden"
      container={false}
    >
      <div
        aria-hidden="true"
        className="bg-editorial-grid pointer-events-none absolute inset-0 [mask-image:linear-gradient(to_bottom,black,transparent_85%)] opacity-35"
      />

      <Container className="relative">
        <SectionHeading
          id="result-title"
          index={index}
          eyebrow={eyebrow}
          title={title}
          description={description}
          badge={sampleLabel}
          className="max-w-3xl"
        />

        <div className="mt-12 grid gap-10 sm:mt-14 lg:grid-cols-12 lg:gap-10">
          <div className="lg:col-span-7">
            {deliverables ? (
              <div>
                <h3 className="type-h3 text-foreground">{deliverables.title}</h3>
                <ul className="mt-5 border-t border-border">
                  {deliverables.items.map((item, index) => (
                    <li
                      key={item}
                      className="flex items-start gap-4 border-b border-border py-4 sm:py-5"
                    >
                      <span
                        aria-hidden="true"
                        dir="ltr"
                        className="type-caption pt-1 text-accent tabular-nums"
                      >
                        {String(index + 1).padStart(2, "0")}
                      </span>
                      <span className="type-body text-foreground/90">{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}
          </div>

          <aside className="flex flex-col gap-8 self-start lg:col-span-5 lg:border-s lg:border-border lg:ps-8">
            {outcomes ? (
              <div>
                <h3 className="type-h3 text-foreground">{outcomes.title}</h3>
                <ul className="mt-4 flex flex-col gap-3">
                  {outcomes.items.map((item) => (
                    <li key={item} className="type-body flex items-start gap-3 text-foreground/85">
                      <span
                        aria-hidden="true"
                        className="mt-2.5 size-1.5 shrink-0 rounded-full bg-accent"
                      />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}

            {externalLink ? (
              <div>
                <Button asChild variant="outline">
                  <a href={externalLink.url} target="_blank" rel="noopener noreferrer">
                    {externalLink.label}
                    <ArrowUpRight
                      aria-hidden="true"
                      className="transition-transform duration-300 ease-editorial group-hover:translate-x-0.5 group-hover:-translate-y-0.5 rtl:-scale-x-100 rtl:group-hover:-translate-x-0.5"
                    />
                  </a>
                </Button>
              </div>
            ) : null}

            {emptyNotice ? (
              <PlaceholderNotice className="bg-background/30">{emptyNotice}</PlaceholderNotice>
            ) : null}
          </aside>
        </div>
      </Container>
    </Section>
  );
}
