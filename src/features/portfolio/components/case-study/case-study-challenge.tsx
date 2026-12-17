import { Container } from "@/components/ui/container";
import { Section } from "@/components/ui/section";
import { SectionHeading } from "@/components/ui/section-heading";
import type {
  CaseStudyChallengeContent,
  CaseStudyListBlock,
} from "@/features/portfolio/lib/case-study-content";

interface CaseStudyChallengeProps {
  content: CaseStudyChallengeContent;
}

function ChallengeList({ block }: { block: CaseStudyListBlock }) {
  return (
    <div>
      <h3 className="type-h3 text-foreground">{block.label}</h3>
      <ul className="mt-4 border-t border-border">
        {block.items.map((item) => (
          <li
            key={item}
            className="type-body flex items-start gap-3 border-b border-border py-4 text-foreground/85"
          >
            <span
              aria-hidden="true"
              className="mt-2.5 size-1.5 shrink-0 rounded-full bg-accent-secondary"
            />
            <span>{item}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function CaseStudyChallenge({ content }: CaseStudyChallengeProps) {
  const {
    index,
    eyebrow,
    title,
    description,
    sampleLabel,
    problem,
    userNeeds,
    constraints,
    mainChallenges,
  } = content;

  return (
    <Section
      id="challenge"
      aria-labelledby="challenge-title"
      tone="surface"
      className="overflow-hidden"
      container={false}
    >
      <div
        aria-hidden="true"
        className="bg-editorial-grid pointer-events-none absolute inset-0 [mask-image:linear-gradient(to_bottom,black,transparent_85%)] opacity-40"
      />

      <Container className="relative">
        <SectionHeading
          id="challenge-title"
          index={index}
          eyebrow={eyebrow}
          title={title}
          description={description}
          badge={sampleLabel}
          className="max-w-3xl"
        />

        <div className="mt-12 grid gap-10 sm:mt-14 lg:grid-cols-12 lg:gap-10">
          <div className="lg:col-span-5">
            <div className="border-s-2 border-accent/60 ps-5 sm:ps-7">
              <h3 className="type-caption text-muted/80">{content.problemLabel}</h3>
              <p className="type-statement mt-4 text-foreground">{problem}</p>
            </div>
          </div>

          {userNeeds || constraints || mainChallenges ? (
            <div className="grid gap-8 sm:grid-cols-2 sm:gap-x-10 lg:col-span-7">
              {userNeeds ? <ChallengeList block={userNeeds} /> : null}
              {constraints ? <ChallengeList block={constraints} /> : null}
              {mainChallenges ? (
                <div className="border-t border-border pt-8 sm:col-span-2">
                  <ChallengeList block={mainChallenges} />
                </div>
              ) : null}
            </div>
          ) : null}
        </div>
      </Container>
    </Section>
  );
}
