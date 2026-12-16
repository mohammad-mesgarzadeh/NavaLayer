interface HeroVisualProps {
  eyebrow: string;
  caption: string;
  ariaLabel: string;
}

/**
 * Abstract architectural composition for the hero.
 * Built with inline SVG and design tokens instead of a raster image, so it
 * stays sharp at any size and adapts to the brand palette.
 */
export function HeroVisual({ eyebrow, caption, ariaLabel }: HeroVisualProps) {
  return (
    <figure className="flex flex-col gap-4">
      <div
        role="img"
        aria-label={ariaLabel}
        className="relative aspect-[4/5] overflow-hidden rounded-panel border border-border bg-surface shadow-card sm:aspect-[5/5] lg:aspect-[4/5]"
      >
        <div aria-hidden="true" className="bg-editorial-grid absolute inset-0 opacity-70" />
        <div
          aria-hidden="true"
          className="absolute -end-16 -top-16 size-56 rounded-full bg-accent-secondary/15 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="absolute -start-16 -bottom-20 size-56 rounded-full bg-accent/10 blur-3xl"
        />

        <svg
          viewBox="0 0 520 640"
          preserveAspectRatio="xMidYMid slice"
          aria-hidden="true"
          focusable="false"
          className="absolute inset-0 h-full w-full"
        >
          {/* Tower panel */}
          <rect
            x="66"
            y="92"
            width="236"
            height="344"
            rx="22"
            className="fill-surface-raised stroke-border-strong"
            strokeWidth="1.5"
          />
          <rect x="94" y="126" width="92" height="12" rx="6" className="fill-accent" />
          <rect x="94" y="152" width="150" height="6" rx="3" className="fill-foreground/20" />
          <rect x="94" y="170" width="120" height="6" rx="3" className="fill-foreground/12" />

          <line
            x1="94"
            y1="216"
            x2="274"
            y2="216"
            className="stroke-border-strong"
            strokeWidth="1"
          />
          <line
            x1="94"
            y1="256"
            x2="274"
            y2="256"
            className="stroke-border-strong"
            strokeWidth="1"
          />
          <line
            x1="94"
            y1="296"
            x2="274"
            y2="296"
            className="stroke-border-strong"
            strokeWidth="1"
          />

          <rect x="94" y="228" width="54" height="8" rx="4" className="fill-accent-secondary" />
          <rect x="162" y="268" width="74" height="8" rx="4" className="fill-accent/70" />
          <rect
            x="94"
            y="344"
            width="182"
            height="64"
            rx="14"
            className="fill-background/70 stroke-border"
            strokeWidth="1"
          />
          <rect x="112" y="366" width="84" height="8" rx="4" className="fill-foreground/35" />
          <circle cx="252" cy="370" r="7" className="fill-accent" />

          {/* Layered glass panel */}
          <rect
            x="236"
            y="266"
            width="224"
            height="300"
            rx="26"
            className="fill-background stroke-accent-secondary/60"
            strokeWidth="1.5"
          />
          <circle
            cx="348"
            cy="416"
            r="116"
            className="fill-none stroke-accent/35"
            strokeWidth="1.5"
            strokeDasharray="3 9"
          />
          <circle
            cx="348"
            cy="416"
            r="86"
            className="fill-none stroke-accent-secondary/70"
            strokeWidth="1.5"
          />
          <circle cx="348" cy="416" r="54" className="fill-accent-secondary" />
          <path
            d="M348 330v172M262 416h172"
            className="stroke-background/60"
            strokeWidth="2"
            strokeLinecap="round"
          />
          <circle cx="426" cy="492" r="14" className="fill-accent" />

          {/* Orb + rings */}
          <circle
            cx="412"
            cy="128"
            r="78"
            className="fill-none stroke-border-strong"
            strokeWidth="1.5"
          />
          <circle cx="412" cy="128" r="48" className="fill-accent" />
          <circle cx="376" cy="92" r="10" className="fill-accent-secondary" />

          {/* Connector line + accent chip */}
          <path
            d="M140 520h150l52 64"
            className="fill-none stroke-border-strong"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle cx="140" cy="520" r="8" className="fill-accent" />
          <rect
            x="304"
            y="84"
            width="154"
            height="40"
            rx="20"
            className="fill-surface stroke-border-strong"
            strokeWidth="1.5"
          />
          <circle cx="328" cy="104" r="5" className="fill-accent" />
          <rect x="342" y="100" width="88" height="8" rx="4" className="fill-foreground/25" />
        </svg>

        <div className="absolute inset-x-5 bottom-5 flex items-center justify-between gap-3 rounded-2xl border border-border bg-background/80 px-4 py-3 backdrop-blur-sm">
          <span className="type-caption text-muted">{eyebrow}</span>
          <span aria-hidden="true" className="size-1.5 rounded-full bg-accent" />
        </div>
      </div>

      <figcaption className="type-small flex items-center justify-between gap-4 px-1 text-muted">
        <span>{caption}</span>
        <span aria-hidden="true" className="hidden h-px flex-1 bg-border sm:block" />
        <span className="type-caption shrink-0 text-accent-secondary">N/L</span>
      </figcaption>
    </figure>
  );
}
