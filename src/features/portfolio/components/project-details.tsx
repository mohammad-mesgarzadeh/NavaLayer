import type { Project } from "@/data/projects";
import { ContactCTA } from "@/features/home/components/contact-cta";
import { getCaseStudyViewModel } from "@/features/portfolio/lib/case-study-content";

import { CaseStudyChallenge } from "./case-study/case-study-challenge";
import { CaseStudyGallery } from "./case-study/case-study-gallery";
import { CaseStudyHero } from "./case-study/case-study-hero";
import { CaseStudyOverview } from "./case-study/case-study-overview";
import { CaseStudyProcess } from "./case-study/case-study-process";
import { CaseStudyResult } from "./case-study/case-study-result";
import { ProjectNavigation } from "./case-study/project-navigation";

interface ProjectDetailsProps {
  project: Project;
}

/**
 * Server-rendered project case study. Optional sections render only when the
 * project data and localized content for that section are both present.
 */
export async function ProjectDetails({ project }: ProjectDetailsProps) {
  const content = await getCaseStudyViewModel(project);

  return (
    <>
      <article>
        <CaseStudyHero content={content.hero} />
        <CaseStudyOverview content={content.overview} />
        {content.challenge ? <CaseStudyChallenge content={content.challenge} /> : null}
        {content.designProcess ? <CaseStudyProcess content={content.designProcess} /> : null}
        {content.developmentProcess ? (
          <CaseStudyProcess content={content.developmentProcess} />
        ) : null}
        {content.gallery ? <CaseStudyGallery content={content.gallery} /> : null}
        {content.result ? <CaseStudyResult content={content.result} /> : null}
      </article>

      <ProjectNavigation content={content.navigation} />
      <ContactCTA />
    </>
  );
}
