import { Reveal } from "@/components/shared/reveal";
import type { AboutPrincipleContent } from "@/features/about/lib/about-content";

interface PrinciplesGridProps {
  items: readonly AboutPrincipleContent[];
}

export function PrinciplesGrid({ items }: PrinciplesGridProps) {
  return (
    <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
      {items.map((principle, index) => (
        <Reveal key={principle.id} delay={(index % 3) * 0.06} className="h-full">
          <article className="group relative flex h-full flex-col gap-4 overflow-hidden rounded-card border border-border bg-surface/55 p-6 transition-colors duration-300 hover:border-border-strong sm:p-7">
            <div className="flex items-center justify-between gap-4">
              <span className="type-caption text-accent tabular-nums">{principle.index}</span>
              <span
                aria-hidden="true"
                className="h-px w-10 bg-border-strong transition-colors duration-300 group-hover:bg-accent/70"
              />
            </div>
            <h3 className="type-h3 text-foreground">{principle.title}</h3>
            <p className="type-body text-muted">{principle.description}</p>
          </article>
        </Reveal>
      ))}
    </div>
  );
}
