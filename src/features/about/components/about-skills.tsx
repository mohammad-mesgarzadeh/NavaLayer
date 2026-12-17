import { Reveal } from "@/components/shared/reveal";
import { PlaceholderNotice } from "@/components/shared/placeholder-notice";
import { Section } from "@/components/ui/section";
import { SectionHeading } from "@/components/ui/section-heading";
import type { AboutSkillsContent } from "@/features/about/lib/about-content";
import { aboutSkillIcons } from "@/features/about/lib/about-icons";
import { cn } from "@/lib/utils";

interface AboutSkillsProps {
  content: AboutSkillsContent;
}

const skillSpans = [
  "lg:col-span-6",
  "lg:col-span-6",
  "lg:col-span-4",
  "lg:col-span-4",
  "lg:col-span-4",
] as const;

export function AboutSkills({ content }: AboutSkillsProps) {
  return (
    <Section id="about-skills" tone="surface" aria-labelledby="about-skills-title">
      <SectionHeading
        id="about-skills-title"
        index={content.meta.index}
        eyebrow={content.meta.eyebrow}
        title={content.meta.title}
        description={content.meta.description}
        className="max-w-3xl"
      />

      <PlaceholderNotice className="mt-8 max-w-2xl">{content.note}</PlaceholderNotice>

      <div className="mt-10 grid gap-x-8 gap-y-10 md:grid-cols-2 lg:mt-12 lg:grid-cols-12 lg:gap-x-10 lg:gap-y-12">
        {content.categories.map((category, index) => {
          const Icon = aboutSkillIcons[category.id];
          const isAlternate = index % 2 === 1;

          return (
            <Reveal
              key={category.id}
              delay={(index % 3) * 0.06}
              className={cn("h-full", skillSpans[index])}
            >
              <article className="group flex h-full flex-col border-t border-border-strong/70 pt-6 transition-colors duration-300 hover:border-accent/60">
                <div className="flex items-center justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <span className="grid size-11 shrink-0 place-items-center rounded-full border border-border-strong bg-surface/60 text-accent transition-[border-color,background-color,transform] duration-300 ease-editorial group-hover:-rotate-6 group-hover:border-accent/50 group-hover:bg-accent/10">
                      <Icon aria-hidden="true" className="size-4" />
                    </span>
                    <span aria-hidden="true" className="type-caption text-muted/50 tabular-nums">
                      {category.index}
                    </span>
                  </div>
                  <span
                    aria-hidden="true"
                    className={cn(
                      "size-1.5 rounded-full",
                      isAlternate ? "bg-accent-secondary" : "bg-accent",
                    )}
                  />
                </div>

                <h3 className="type-h3 mt-7 text-foreground">{category.title}</h3>
                <p className="type-body mt-3 max-w-xl text-muted">{category.description}</p>

                <ul className="mt-6 flex flex-col gap-3 border-t border-border pt-5">
                  {category.items.map((item) => (
                    <li key={item} className="type-small flex items-start gap-3 text-foreground/85">
                      <span
                        aria-hidden="true"
                        className={cn(
                          "mt-2 size-1.5 shrink-0 rounded-full",
                          isAlternate ? "bg-accent-secondary" : "bg-accent",
                        )}
                      />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </article>
            </Reveal>
          );
        })}
      </div>
    </Section>
  );
}
