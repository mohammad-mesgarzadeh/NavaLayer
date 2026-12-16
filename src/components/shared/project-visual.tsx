import type { ProjectAccent, ProjectVisual as ProjectVisualVariant } from "@/data/projects";
import { cn } from "@/lib/utils";

const palettes: Record<
  ProjectAccent,
  {
    primaryFill: string;
    primaryStroke: string;
    secondaryFill: string;
    secondaryStroke: string;
    softFill: string;
  }
> = {
  accent: {
    primaryFill: "fill-accent",
    primaryStroke: "stroke-accent",
    secondaryFill: "fill-accent-secondary",
    secondaryStroke: "stroke-accent-secondary",
    softFill: "fill-accent/15",
  },
  secondary: {
    primaryFill: "fill-accent-secondary",
    primaryStroke: "stroke-accent-secondary",
    secondaryFill: "fill-accent",
    secondaryStroke: "stroke-accent",
    softFill: "fill-accent-secondary/15",
  },
  duo: {
    primaryFill: "fill-accent",
    primaryStroke: "stroke-accent",
    secondaryFill: "fill-accent-secondary",
    secondaryStroke: "stroke-accent-secondary",
    softFill: "fill-accent/15",
  },
  neutral: {
    primaryFill: "fill-foreground",
    primaryStroke: "stroke-foreground",
    secondaryFill: "fill-muted",
    secondaryStroke: "stroke-muted",
    softFill: "fill-foreground/10",
  },
};

const gridX = [100, 200, 300, 400, 500, 600, 700];
const gridY = [100, 200, 300, 400, 500];

function GridLines() {
  return (
    <g className="stroke-foreground/10" strokeWidth="1">
      {gridX.map((x) => (
        <line key={`x-${x}`} x1={x} y1="0" x2={x} y2="600" />
      ))}
      {gridY.map((y) => (
        <line key={`y-${y}`} x1="0" y1={y} x2="800" y2={y} />
      ))}
    </g>
  );
}

interface ProjectVisualProps {
  variant: ProjectVisualVariant;
  accent?: ProjectAccent;
  className?: string;
}

/**
 * Abstract geometric project artwork rendered as inline SVG using design tokens.
 * Purely decorative: the project title and summary provide the semantics.
 */
export function ProjectVisual({ variant, accent = "accent", className }: ProjectVisualProps) {
  const palette = palettes[accent];

  return (
    <svg
      viewBox="0 0 800 600"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
      focusable="false"
      className={cn("h-full w-full", className)}
    >
      <rect width="800" height="600" className="fill-surface" />
      <GridLines />

      {variant === "grid" && (
        <g>
          <rect
            x="96"
            y="84"
            width="360"
            height="430"
            rx="28"
            className="fill-surface-raised stroke-border-strong"
            strokeWidth="1.5"
          />
          <rect
            x="444"
            y="210"
            width="260"
            height="260"
            rx="24"
            className={cn(palette.softFill, palette.secondaryStroke)}
            strokeWidth="1.5"
            transform="rotate(8 574 340)"
          />
          <circle cx="560" cy="156" r="74" className={palette.primaryFill} />
          <circle
            cx="560"
            cy="156"
            r="108"
            className={cn("fill-none", palette.primaryStroke)}
            strokeWidth="1.5"
            opacity="0.55"
          />
          <rect x="132" y="120" width="78" height="8" rx="4" className={palette.primaryFill} />
          <rect x="132" y="140" width="160" height="6" rx="3" className="fill-foreground/20" />
          <path
            d="M132 452H420"
            className={palette.primaryStroke}
            strokeWidth="2"
            strokeDasharray="2 10"
            strokeLinecap="round"
            opacity="0.7"
          />
          <rect
            x="392"
            y="236"
            width="56"
            height="56"
            rx="14"
            className={palette.primaryFill}
            opacity="0.9"
          />
        </g>
      )}

      {variant === "arc" && (
        <g>
          <circle
            cx="400"
            cy="330"
            r="236"
            className={cn("fill-none", palette.secondaryStroke)}
            strokeWidth="1.5"
            opacity="0.45"
          />
          <circle
            cx="400"
            cy="330"
            r="182"
            className={cn("fill-none", palette.primaryStroke)}
            strokeWidth="1.5"
            opacity="0.65"
          />
          <circle
            cx="400"
            cy="330"
            r="128"
            className={cn("fill-none", palette.secondaryStroke)}
            strokeWidth="1.5"
            opacity="0.8"
          />
          <circle cx="400" cy="330" r="74" className={palette.primaryFill} />
          <path
            d="M400 94A236 236 0 0 1 636 330"
            className={cn("fill-none", palette.primaryStroke)}
            strokeWidth="18"
            strokeLinecap="round"
          />
          <circle cx="636" cy="330" r="20" className={palette.secondaryFill} />
          <circle cx="236" cy="190" r="10" className="fill-foreground" />
          <line
            x1="120"
            y1="506"
            x2="680"
            y2="94"
            className="stroke-foreground/15"
            strokeWidth="1.5"
          />
          <rect x="104" y="96" width="112" height="8" rx="4" className={palette.secondaryFill} />
        </g>
      )}

      {variant === "layers" && (
        <g>
          <path
            d="M400 110 660 250 400 390 140 250Z"
            className="fill-surface-raised stroke-border-strong"
            strokeWidth="1.5"
          />
          <path
            d="M400 178 620 298 400 418 180 298Z"
            className={cn(palette.softFill, palette.secondaryStroke)}
            strokeWidth="1.5"
          />
          <path
            d="M400 248 560 334 400 420 240 334Z"
            className={palette.primaryFill}
            opacity="0.92"
          />
          <path
            d="M140 390 400 530 660 390"
            className="fill-none stroke-foreground/20"
            strokeWidth="2"
            strokeLinecap="round"
          />
          <circle cx="658" cy="150" r="26" className={palette.secondaryFill} />
          <circle cx="140" cy="454" r="12" className={palette.primaryFill} />
          <rect x="352" y="306" width="96" height="8" rx="4" className="fill-background/70" />
        </g>
      )}

      {variant === "orbit" && (
        <g>
          <circle
            cx="400"
            cy="300"
            r="196"
            className={cn("fill-none", palette.secondaryStroke)}
            strokeWidth="1.5"
            opacity="0.55"
          />
          <circle
            cx="400"
            cy="300"
            r="132"
            className={cn("fill-none", palette.primaryStroke)}
            strokeWidth="1.5"
            opacity="0.7"
          />
          <ellipse
            cx="400"
            cy="300"
            rx="260"
            ry="92"
            className={cn("fill-none", palette.primaryStroke)}
            strokeWidth="1.5"
            opacity="0.45"
            transform="rotate(-22 400 300)"
          />
          <circle cx="400" cy="300" r="52" className={palette.primaryFill} />
          <circle cx="596" cy="216" r="26" className={palette.secondaryFill} />
          <circle cx="246" cy="404" r="16" className="fill-foreground" />
          <rect
            x="100"
            y="96"
            width="64"
            height="64"
            rx="16"
            className={cn("fill-none", palette.secondaryStroke)}
            strokeWidth="2"
          />
          <rect
            x="636"
            y="438"
            width="64"
            height="64"
            rx="32"
            className={cn("fill-none", palette.primaryStroke)}
            strokeWidth="2"
          />
          <path
            d="M368 300h64M400 268v64"
            className="stroke-background"
            strokeWidth="4"
            strokeLinecap="round"
          />
        </g>
      )}
    </svg>
  );
}
