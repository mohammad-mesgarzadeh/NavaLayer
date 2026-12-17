import { PlaceholderNotice } from "@/components/shared/placeholder-notice";
import { Section } from "@/components/ui/section";
import { SectionHeading } from "@/components/ui/section-heading";
import type { CaseStudyGalleryContent } from "@/features/portfolio/lib/case-study-content";

import { ProjectGallery } from "./project-gallery";

interface CaseStudyGalleryProps {
  content: CaseStudyGalleryContent;
}

export function CaseStudyGallery({ content }: CaseStudyGalleryProps) {
  return (
    <Section id={content.id} aria-labelledby="project-gallery-title">
      <SectionHeading
        id="project-gallery-title"
        index={content.index}
        eyebrow={content.eyebrow}
        title={content.title}
        description={content.description}
        badge={content.sampleLabel}
        className="max-w-3xl"
      />

      {content.placeholderNotice ? (
        <PlaceholderNotice className="mt-8 max-w-3xl">
          {content.placeholderNotice}
        </PlaceholderNotice>
      ) : null}

      <ProjectGallery items={content.items} labels={content.labels} />
    </Section>
  );
}
