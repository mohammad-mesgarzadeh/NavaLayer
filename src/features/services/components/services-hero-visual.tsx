import { cn } from "@/lib/utils";

interface ServicesHeroVisualProps {
  ariaLabel: string;
  eyebrow: string;
  caption: string;
  layers: readonly string[];
  count: number;
}

/**
 * Abstract "service layers" composition for the Services hero. Built with
 * inline SVG/CSS so it stays crisp, mirrors naturally in RTL, and needs no
 * image downloads.
 */
export function ServicesHeroVisual({
  ariaLabel,
  eyebrow,
  caption,
  layers,
  count,
}: ServicesHeroVisualProps) {
  const range = count > 1 ? `01 — ${String(count).padStart(2, "0")}` : "01";

  return (
    <figure
      data-slot="services-hero-visual"
      className="group relative mx-auto w-full max-w-[27rem] lg:max-w-none"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -inset-3 hidden rounded-[2.4rem] border border-border/50 lg:block"
      />

      <div
        role="img"
        aria-label={ariaLabel}
        className="relative aspect-[3/4] overflow-hidden rounded-panel border border-border bg-surface shadow-card transition-[border-color,transform] duration-500 ease-editorial group-hover:-translate-y-1 group-hover:border-border-strong sm:aspect-[4/5]"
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
          className="absolute inset-0 flex items-center justify-center px-5 pt-14 pb-14 sm:pt-16 sm:pb-16"
        >
          <div className="relative h-full w-full max-w-[20rem]">
            <div className="absolute inset-x-2 top-[7%] bottom-[8%] -rotate-[6deg] rounded-[1.9rem] border border-accent-secondary/35 transition-transform duration-700 ease-editorial group-hover:-rotate-[3deg]" />
            <div className="absolute inset-x-7 top-[11%] bottom-[5%] rotate-[4deg] rounded-[1.6rem] border border-accent/25 transition-transform duration-700 ease-editorial group-hover:rotate-[2deg]" />

            <div className="animate-orbit absolute end-0 top-[4%] size-[7.5rem] rounded-full border border-dashed border-accent/40">
              <span className="absolute end-0 top-0 size-2 rounded-full bg-accent" />
            </div>

            <div className="absolute end-3 top-[6%] grid size-16 place-items-center rounded-full bg-accent text-background shadow-glow transition-transform duration-700 ease-editorial group-hover:scale-105">
              <span className="absolute inset-2.5 rounded-full border border-background/25" />
              <span className="font-display text-xl font-semibold tracking-[-0.06em]">N</span>
            </div>

            <svg
              viewBox="0 0 160 160"
              className="absolute start-0 top-[44%] size-28 overflow-visible"
            >
              <circle
                cx="80"
                cy="80"
                r="58"
                className="fill-none stroke-accent-secondary/60"
                strokeWidth="1.5"
              />
              <path
                d="M80 22A58 58 0 0 1 138 80"
                className="fill-none stroke-accent-secondary"
                strokeWidth="9"
                strokeLinecap="round"
              />
              <circle cx="22" cy="80" r="5" className="fill-accent-secondary" />
            </svg>

            <div className="absolute inset-x-4 top-[19%] bottom-[9%] flex flex-col rounded-[1.5rem] border border-border-strong bg-background/90 p-3.5 shadow-card transition-transform duration-700 ease-editorial group-hover:-translate-y-1 sm:p-4">
              <div className="flex items-center justify-between gap-3 border-b border-border/80 pb-3">
                <span className="type-caption text-muted/80">N/L</span>
                <span dir="ltr" className="type-caption text-accent-secondary tabular-nums">
                  {String(count).padStart(2, "0")}
                </span>
              </div>

              <ul className="mt-3 flex flex-1 flex-col justify-center gap-2 sm:mt-4 sm:gap-2.5">
                {layers.map((layer, index) => (
                  <li
                    key={layer}
                    className="flex items-center gap-3 rounded-xl border border-border/80 bg-surface/40 px-2.5 py-2 sm:px-3"
                  >
                    <span
                      className={cn(
                        "grid size-6 shrink-0 place-items-center rounded-full font-display text-[0.65rem] font-semibold sm:size-7",
                        index === 1
                          ? "bg-accent-secondary text-background"
                          : "bg-accent text-background",
                      )}
                    >
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    <span className="type-small min-w-0 flex-1 leading-snug font-medium text-foreground/90">
                      {layer}
                    </span>
                    <span className="flex shrink-0 items-center gap-0.5">
                      <span className="size-1 rounded-full bg-accent/80" />
                      <span className="size-1 rounded-full bg-accent/50" />
                      <span className="size-1 rounded-full bg-accent-secondary/70" />
                    </span>
                  </li>
                ))}
              </ul>

              <div className="mt-3 flex items-center gap-2 border-t border-border/80 pt-3">
                <span className="h-1 flex-1 rounded-full bg-accent/70" />
                <span className="h-1 w-10 rounded-full bg-accent-secondary/70" />
                <span className="h-1 w-5 rounded-full bg-foreground/20" />
              </div>
            </div>

            <span className="absolute start-0 bottom-[5%] size-3 border-s border-b border-accent/50" />
            <span className="absolute end-0 bottom-[5%] size-3 border-e border-b border-accent-secondary/50" />
          </div>
        </div>

        <div
          aria-hidden="true"
          className="absolute inset-x-0 bottom-0 z-20 flex items-center justify-between gap-3 border-t border-border/70 bg-background/70 px-4 py-3 sm:px-5 sm:py-4"
        >
          <span dir="ltr" className="type-caption text-muted/80 tabular-nums">
            {range}
          </span>
          <span className="flex items-center gap-2">
            <span className="h-px w-10 bg-border-strong" />
            <span className="size-1.5 rounded-full bg-accent" />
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
