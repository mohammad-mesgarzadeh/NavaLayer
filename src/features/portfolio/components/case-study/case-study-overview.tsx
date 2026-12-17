import { PlaceholderNotice } from "@/components/shared/placeholder-notice";
import { Section } from "@/components/ui/section";
import { SectionHeading } from "@/components/ui/section-heading";
import type { CaseStudyOverviewContent } from "@/features/portfolio/lib/case-study-content";

interface CaseStudyOverviewProps {
  content: CaseStudyOverviewContent;
}

export function CaseStudyOverview({ content }: CaseStudyOverviewProps) {
  const { meta, approach, objectives, scope, role, incompleteNotice } = content;

  return (
    <Section id="overview" aria-labelledby="overview-title">
      <SectionHeading
        id="overview-title"
        index={meta.index}
        eyebrow={meta.eyebrow}
        title={meta.title}
        description={meta.description}
        badge={meta.sampleLabel}
        className="max-w-3xl"
      />

      <div className="mt-12 grid gap-x-8 gap-y-12 sm:mt-14 lg:grid-cols-12 lg:gap-x-10">
        <div className="lg:col-span-7">
          <div className="border-s-2 border-accent/60 ps-5 sm:ps-7">
            <p className="type-statement text-foreground">{content.background}</p>
          </div>

          <div className="mt-10 max-w-2xl">
            <h3 className="type-caption text-muted/80">{approach.title}</h3>
            <p className="type-body mt-3 text-muted">{approach.body}</p>
          </div>

          {objectives ? (
            <div className="mt-12 max-w-2xl">
              <h3 className="type-h3 text-foreground">{objectives.title}</h3>
              <ol className="mt-5 border-t border-border">
                {objectives.items.map((item, index) => (
                  <li
                    key={item}
                    className="grid grid-cols-[2.25rem_1fr] items-start gap-3 border-b border-border py-4 sm:grid-cols-[3rem_1fr] sm:gap-4 sm:py-5"
                  >
                    <span
                      aria-hidden="true"
                      dir="ltr"
                      className="type-caption pt-1 text-muted/80 tabular-nums"
                    >
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    <span className="type-body text-foreground/85">{item}</span>
                  </li>
                ))}
              </ol>
            </div>
          ) : null}
        </div>

        <aside className="flex flex-col gap-8 self-start lg:col-span-5 lg:border-s lg:border-border lg:ps-8">
          <div>
            <h3 className="type-caption text-muted/80">{scope.title}</h3>
            <ul className="mt-4 flex flex-col gap-3">
              {scope.items.map((item) => (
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

          {role ? (
            <div className="border-t border-border pt-6">
              <h3 className="type-caption text-muted/80">{role.title}</h3>
              <p className="type-body mt-3 text-muted">{role.body}</p>
            </div>
          ) : null}

          {incompleteNotice ? <PlaceholderNotice>{incompleteNotice}</PlaceholderNotice> : null}
        </aside>
      </div>
    </Section>
  );
}
