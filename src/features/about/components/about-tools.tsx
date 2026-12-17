import { Reveal } from "@/components/shared/reveal";
import { PlaceholderNotice } from "@/components/shared/placeholder-notice";
import { Badge } from "@/components/ui/badge";
import { Section } from "@/components/ui/section";
import { SectionHeading } from "@/components/ui/section-heading";
import type { AboutToolsContent } from "@/features/about/lib/about-content";
import { aboutToolIcons } from "@/features/about/lib/about-icons";
import { cn } from "@/lib/utils";

interface AboutToolsProps {
  content: AboutToolsContent;
}

const toolSpans = [
  "lg:col-span-3",
  "lg:col-span-3",
  "lg:col-span-2",
  "lg:col-span-2",
  "lg:col-span-2",
] as const;

export function AboutTools({ content }: AboutToolsProps) {
  return (
    <Section id="about-tools" tone="surface" aria-labelledby="about-tools-title">
      <SectionHeading
        id="about-tools-title"
        index={content.meta.index}
        eyebrow={content.meta.eyebrow}
        title={content.meta.title}
        description={content.meta.description}
        className="max-w-3xl"
      />

      <div className="mt-10 grid gap-5 md:grid-cols-2 lg:mt-12 lg:grid-cols-6">
        {content.categories.map((category, index) => {
          const Icon = aboutToolIcons[category.id];
          const isCompact = index >= 2;

          return (
            <Reveal
              key={category.id}
              delay={(index % 3) * 0.06}
              className={cn("h-full", toolSpans[index])}
            >
              <article
                className={cn(
                  "flex h-full flex-col rounded-card border border-border bg-background/50 p-6 transition-colors duration-300 hover:border-border-strong",
                  isCompact && "lg:p-5",
                )}
              >
                <div className="flex items-center justify-between gap-4">
                  <span className="grid size-11 shrink-0 place-items-center rounded-full border border-border-strong bg-surface/60 text-accent">
                    <Icon aria-hidden="true" className="size-4" />
                  </span>
                  <span aria-hidden="true" className="type-caption text-muted/80 tabular-nums">
                    {category.index}
                  </span>
                </div>

                <h3 className="type-h3 mt-6 text-foreground">{category.title}</h3>
                <p className="type-small mt-2 text-muted">{category.description}</p>

                <div className="mt-5 flex flex-1 flex-col justify-end">
                  {category.items?.length ? (
                    <ul className="flex flex-wrap gap-2">
                      {category.items.map((item) => (
                        <li key={item}>
                          <Badge
                            variant="outline"
                            dir="auto"
                            className="tracking-normal text-foreground/80 normal-case"
                          >
                            {item}
                          </Badge>
                        </li>
                      ))}
                    </ul>
                  ) : category.pendingLabel ? (
                    <PlaceholderNotice className="bg-surface/40 px-3 py-2.5">
                      {category.pendingLabel}
                    </PlaceholderNotice>
                  ) : null}
                </div>
              </article>
            </Reveal>
          );
        })}
      </div>

      <p className="type-small mt-8 max-w-3xl border-t border-border pt-5 text-muted">
        {content.note}
      </p>
    </Section>
  );
}
