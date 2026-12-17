import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

export interface SectionHeadingProps {
  /** Decorative section numeral shown before the eyebrow. */
  index?: string;
  eyebrow?: string;
  title: string;
  description?: string;
  /** Optional disclosure pill rendered beside the eyebrow (e.g. sample content). */
  badge?: string;
  align?: "start" | "center";
  as?: "h1" | "h2" | "h3";
  id?: string;
  className?: string;
  titleClassName?: string;
  descriptionClassName?: string;
}

export function SectionHeading({
  index,
  eyebrow,
  title,
  description,
  badge,
  align = "start",
  as: Heading = "h2",
  id,
  className,
  titleClassName,
  descriptionClassName,
}: SectionHeadingProps) {
  return (
    <div
      className={cn(
        "flex flex-col gap-4",
        align === "center" ? "mx-auto max-w-3xl items-center text-center" : "items-start",
        className,
      )}
    >
      {eyebrow ? (
        <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
          <p className="flex flex-wrap items-center gap-x-3 gap-y-2">
            {index ? (
              <span aria-hidden="true" className="type-caption text-muted/80 tabular-nums">
                {index}
              </span>
            ) : null}
            <span aria-hidden="true" className="h-px w-8 bg-accent/70" />
            <span className="type-eyebrow text-accent">{eyebrow}</span>
          </p>
          {badge ? (
            <Badge variant="muted" className="border-border-strong bg-transparent">
              {badge}
            </Badge>
          ) : null}
        </div>
      ) : null}
      <Heading id={id} className={cn("type-h2 text-foreground", titleClassName)}>
        {title}
      </Heading>
      {description ? (
        <p className={cn("type-lead max-w-2xl text-muted", descriptionClassName)}>{description}</p>
      ) : null}
    </div>
  );
}
