interface HeroVisualProps {
  eyebrow: string;
  caption: string;
  ariaLabel: string;
}

/**
 * Editorial "layered canvas" artwork for the hero.
 * Built with inline SVG and HTML/CSS tokens instead of raster imagery, so it
 * stays sharp at any size, mirrors in RTL, and adapts to the brand palette.
 */
export function HeroVisual({ eyebrow, caption, ariaLabel }: HeroVisualProps) {
  return (
    <figure className="group relative mx-auto w-full max-w-[33rem]">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -inset-3 hidden rounded-[2.25rem] border border-border/50 lg:block"
      />

      <div
        role="img"
        aria-label={ariaLabel}
        className="relative aspect-[4/5] overflow-hidden rounded-panel border border-border bg-surface shadow-card transition-[border-color,transform] duration-500 ease-editorial group-hover:-translate-y-1 group-hover:border-border-strong sm:aspect-[5/5] lg:aspect-[4/5]"
      >
        <div aria-hidden="true" className="bg-editorial-grid absolute inset-0 opacity-70" />

        <div
          aria-hidden="true"
          className="absolute inset-x-0 top-0 z-20 flex items-center justify-between gap-3 border-b border-border/70 bg-background/70 px-5 py-4"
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
          className="absolute inset-0 flex items-center justify-center px-6 pt-14 pb-14"
        >
          <div className="relative h-full max-h-[25rem] w-full max-w-[21rem]">
            {/* Offset sheet outlines */}
            <div className="absolute inset-x-3 top-4 bottom-10 rotate-[-7deg] rounded-[1.75rem] border border-accent-secondary/45 transition-transform duration-700 ease-editorial group-hover:rotate-[-4deg]" />
            <div className="absolute inset-x-7 top-10 bottom-4 rotate-[5deg] rounded-[1.5rem] border border-accent/25 transition-transform duration-700 ease-editorial group-hover:rotate-[2deg]" />

            {/* Orbital ring */}
            <div className="animate-orbit absolute end-0 top-0 size-[8.5rem] rounded-full border border-dashed border-accent/45">
              <span className="absolute end-0 top-0 size-2 rounded-full bg-accent" />
            </div>

            {/* Lime disc */}
            <div className="absolute end-5 top-5 grid size-20 place-items-center rounded-full bg-accent text-background shadow-glow transition-transform duration-700 ease-editorial group-hover:scale-105">
              <span className="absolute inset-3 rounded-full border border-background/25" />
              <span className="font-display text-2xl font-semibold tracking-[-0.06em]">N</span>
            </div>

            {/* Purple arc */}
            <svg
              viewBox="0 0 160 160"
              className="absolute start-0 top-[30%] size-32 overflow-visible"
            >
              <circle
                cx="80"
                cy="80"
                r="58"
                className="fill-none stroke-accent-secondary/70"
                strokeWidth="1.5"
              />
              <path
                d="M80 22A58 58 0 0 1 138 80"
                className="fill-none stroke-accent-secondary"
                strokeWidth="10"
                strokeLinecap="round"
              />
              <circle cx="22" cy="80" r="6" className="fill-accent-secondary" />
            </svg>

            {/* Front sheet with layered monogram */}
            <div className="absolute inset-x-1 top-[26%] bottom-1 rounded-[1.75rem] border border-border-strong bg-background/90 p-4 shadow-card transition-transform duration-700 ease-editorial group-hover:-translate-y-1.5">
              <div className="flex items-center justify-between gap-3 border-b border-border/80 pb-3">
                <span className="type-caption text-muted/80">N/L</span>
                <span className="type-caption text-accent-secondary tabular-nums">001</span>
              </div>

              <svg viewBox="0 0 200 120" className="mt-3 w-full" fill="none">
                <path
                  d="M26 104 92 20l58 84"
                  className="stroke-accent"
                  strokeWidth="7"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <path
                  d="M62 110 116 40l44 64"
                  className="stroke-accent-secondary"
                  strokeWidth="4.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  opacity="0.9"
                />
                <circle cx="166" cy="104" r="5" className="fill-accent" />
              </svg>

              <div className="mt-3 flex items-center gap-2">
                <span className="h-1.5 flex-1 rounded-full bg-accent/70" />
                <span className="h-1.5 w-10 rounded-full bg-accent-secondary/70" />
                <span className="h-1.5 w-5 rounded-full bg-foreground/20" />
              </div>
            </div>

            {/* Registration marks */}
            <span className="absolute start-0 bottom-0 size-3 border-s border-b border-accent/50" />
            <span className="absolute end-0 bottom-0 size-3 border-e border-b border-accent-secondary/50" />
          </div>
        </div>

        <div
          aria-hidden="true"
          className="absolute inset-x-0 bottom-0 z-20 flex items-center justify-between gap-3 border-t border-border/70 bg-background/70 px-5 py-4"
        >
          <span className="type-caption text-muted/80 tabular-nums">01 — 04</span>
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
