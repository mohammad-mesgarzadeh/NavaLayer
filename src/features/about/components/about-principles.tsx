import { Section } from "@/components/ui/section";
import { SectionHeading } from "@/components/ui/section-heading";
import type { AboutPrinciplesContent } from "@/features/about/lib/about-content";

import { PrinciplesGrid } from "./principles-grid";

interface AboutPrinciplesProps {
  content: AboutPrinciplesContent;
}

export function AboutPrinciples({ content }: AboutPrinciplesProps) {
  return (
    <Section id="about-principles" aria-labelledby="about-principles-title">
      <SectionHeading
        id="about-principles-title"
        index={content.meta.index}
        eyebrow={content.meta.eyebrow}
        title={content.meta.title}
        description={content.meta.description}
        className="max-w-3xl"
      />

      <div className="mt-10 lg:mt-12">
        <PrinciplesGrid items={content.items} />
      </div>
    </Section>
  );
}
