import { Reveal } from "@/components/shared/reveal";
import { PlaceholderNotice } from "@/components/shared/placeholder-notice";
import { Section } from "@/components/ui/section";
import { SectionHeading } from "@/components/ui/section-heading";
import type { AboutIntroContent } from "@/features/about/lib/about-content";
import { aboutIntroIcons } from "@/features/about/lib/about-icons";
import { cn } from "@/lib/utils";

interface AboutIntroProps {
  content: AboutIntroContent;
}

const introSpans = ["lg:col-span-7", "lg:col-span-5", "lg:col-span-5", "lg:col-span-7"] as const;

export function AboutIntro({ content }: AboutIntroProps) {
  return (
    <Section id="about-intro" aria-labelledby="about-intro-title">
      <SectionHeading
        id="about-intro-title"
        index={content.meta.index}
        eyebrow={content.meta.eyebrow}
        title={content.meta.title}
        description={content.meta.description}
        className="max-w-3xl"
      />

      <PlaceholderNotice className="mt-8 max-w-2xl border-border-strong/70 bg-background/30">
        {content.note}
      </PlaceholderNotice>

      <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:mt-12 lg:grid-cols-12 lg:gap-6">
        {content.items.map((item, index) => {
          const Icon = aboutIntroIcons[item.id];
          const accent = index % 2 === 0 ? "text-accent" : "text-accent-secondary";

          return (
            <Reveal
              key={item.id}
              delay={(index % 2) * 0.07}
              className={cn("h-full", introSpans[index])}
            >
              <article className="group flex h-full flex-col rounded-card border border-border bg-surface/55 p-6 transition-[border-color,background-color] duration-300 hover:border-border-strong hover:bg-surface/70 sm:p-7">
                <div className="flex items-center justify-between gap-4">
                  <span
                    className={cn(
                      "grid size-11 place-items-center rounded-full border border-border-strong bg-background/50 transition-transform duration-300 ease-editorial group-hover:-rotate-6",
                      accent,
                    )}
                  >
                    <Icon aria-hidden="true" className="size-4" />
                  </span>
                  <span aria-hidden="true" className="type-caption text-muted/80 tabular-nums">
                    {item.index}
                  </span>
                </div>

                <h3 className="type-h3 mt-7 text-foreground">{item.title}</h3>
                <p className="type-body mt-3 max-w-xl text-muted">{item.description}</p>

                <span aria-hidden="true" className="mt-auto block pt-7">
                  <span className="block h-px w-full bg-border transition-colors duration-300 group-hover:bg-border-strong" />
                </span>
              </article>
            </Reveal>
          );
        })}
      </div>
    </Section>
  );
}
