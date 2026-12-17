import { Mail } from "lucide-react";

interface ContactHeroVisualProps {
  ariaLabel: string;
  eyebrow: string;
  caption: string;
  layers: readonly string[];
}

/**
 * Abstract contact brief visual for the Contact hero. Mirrors naturally in RTL
 * and contains no fake message content or real form values.
 */
export function ContactHeroVisual({ ariaLabel, eyebrow, caption, layers }: ContactHeroVisualProps) {
  return (
    <figure className="group relative mx-auto w-full max-w-[24rem] lg:max-w-none">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -inset-3 hidden rounded-[2.4rem] border border-border/50 lg:block"
      />

      <div
        role="img"
        aria-label={ariaLabel}
        className="relative aspect-[4/5] overflow-hidden rounded-panel border border-border bg-surface shadow-card transition-[border-color,transform] duration-500 ease-editorial group-hover:-translate-y-1 group-hover:border-border-strong"
      >
        <div aria-hidden="true" className="bg-editorial-grid absolute inset-0 opacity-70" />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -end-16 top-16 size-56 rounded-full bg-accent-secondary/10 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -start-12 bottom-12 size-52 rounded-full bg-accent/10 blur-3xl"
        />

        <div
          aria-hidden="true"
          className="absolute inset-x-0 top-0 z-20 flex items-center justify-between gap-3 border-b border-border/70 bg-background/70 px-4 py-3 sm:px-5 sm:py-4"
        >
          <span className="type-caption text-muted">{eyebrow}</span>
          <span className="flex items-center gap-1.5">
            <span className="size-1.5 rounded-full bg-accent" />
            <span className="size-1.5 rounded-full bg-accent-secondary" />
            <span className="size-1.5 rounded-full bg-foreground/20" />
          </span>
        </div>

        <div
          aria-hidden="true"
          className="absolute inset-0 flex items-center justify-center px-5 pt-16 pb-14 sm:pt-18 sm:pb-16"
        >
          <div className="relative h-full w-full max-w-[18.5rem]">
            <div className="absolute inset-x-3 top-[8%] bottom-[9%] -rotate-[5deg] rounded-[1.9rem] border border-accent-secondary/35 transition-transform duration-700 ease-editorial group-hover:-rotate-[2deg]" />
            <div className="absolute inset-x-7 top-[12%] bottom-[6%] rotate-[4deg] rounded-[1.6rem] border border-accent/25 transition-transform duration-700 ease-editorial group-hover:rotate-[2deg]" />

            <div className="animate-orbit absolute end-0 top-[3%] size-[6rem] rounded-full border border-dashed border-accent-secondary/40">
              <span className="absolute end-0 top-0 size-2 rounded-full bg-accent-secondary" />
            </div>

            <div className="absolute start-0 top-[6%] grid size-12 place-items-center rounded-full bg-accent text-background shadow-glow transition-transform duration-700 ease-editorial group-hover:-translate-y-1">
              <Mail className="size-5" />
            </div>

            <div className="absolute inset-x-4 top-[21%] bottom-[8%] flex flex-col rounded-[1.5rem] border border-border-strong bg-background/90 p-4 shadow-card transition-transform duration-700 ease-editorial group-hover:-translate-y-1 sm:p-5">
              <div className="flex items-center justify-between gap-3 border-b border-border/80 pb-3">
                <span dir="ltr" className="type-caption text-muted/80">
                  N/L
                </span>
                <span className="flex items-center gap-1">
                  <span className="size-1 rounded-full bg-accent" />
                  <span className="size-1 rounded-full bg-accent-secondary" />
                </span>
              </div>

              <ul className="mt-3 flex flex-1 flex-col justify-center gap-2.5">
                {layers.map((layer, index) => (
                  <li
                    key={layer}
                    className="flex items-center gap-3 rounded-xl border border-border/80 bg-surface/40 px-3 py-2"
                  >
                    <span
                      className={
                        index % 2 === 0
                          ? "grid size-6 shrink-0 place-items-center rounded-full bg-accent/15 font-display text-[0.62rem] font-semibold text-accent"
                          : "grid size-6 shrink-0 place-items-center rounded-full bg-accent-secondary/15 font-display text-[0.62rem] font-semibold text-accent-secondary"
                      }
                    >
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    <span className="type-small min-w-0 flex-1 leading-snug font-medium text-foreground/90">
                      {layer}
                    </span>
                    <span className="size-1.5 shrink-0 rounded-full bg-border-strong" />
                  </li>
                ))}
              </ul>

              <div className="mt-3 flex items-center gap-2 border-t border-border/80 pt-3">
                <span className="h-1 flex-1 rounded-full bg-accent/70" />
                <span className="h-1 w-10 rounded-full bg-accent-secondary/70" />
                <span className="h-1 w-5 rounded-full bg-foreground/20" />
              </div>
            </div>
          </div>
        </div>

        <div
          aria-hidden="true"
          className="absolute inset-x-0 bottom-0 z-20 flex items-center justify-between gap-3 border-t border-border/70 bg-background/70 px-4 py-3 sm:px-5 sm:py-4"
        >
          <span dir="ltr" className="type-caption text-muted/60 tabular-nums">
            01 — 04
          </span>
          <span className="flex items-center gap-2">
            <span className="h-px w-10 bg-border-strong" />
            <span className="size-1.5 rounded-full bg-accent-secondary" />
          </span>
        </div>
      </div>

      <figcaption className="type-small mt-4 flex items-center justify-between gap-4 px-1 text-muted">
        <span>{caption}</span>
        <span aria-hidden="true" className="hidden h-px flex-1 bg-border sm:block" />
        <span className="type-caption shrink-0 text-accent-secondary">N/L</span>
      </figcaption>
    </figure>
  );
}
