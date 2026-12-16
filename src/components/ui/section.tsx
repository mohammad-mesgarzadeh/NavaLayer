import { cva, type VariantProps } from "class-variance-authority";
import type { ComponentProps } from "react";

import { cn } from "@/lib/utils";

import { Container } from "./container";

const sectionVariants = cva("relative", {
  variants: {
    spacing: {
      compact: "py-12 sm:py-16",
      default: "py-20 sm:py-28 lg:py-32",
      spacious: "py-24 sm:py-32 lg:py-40",
    },
    tone: {
      default: "",
      surface: "border-y border-border bg-surface/35",
      none: "",
    },
  },
  defaultVariants: {
    spacing: "default",
    tone: "default",
  },
});

export interface SectionProps
  extends ComponentProps<"section">, VariantProps<typeof sectionVariants> {
  /** Wrap content in the page Container (default: true). */
  container?: boolean;
}

export function Section({
  className,
  spacing,
  tone,
  container = true,
  children,
  ...props
}: SectionProps) {
  return (
    <section
      data-slot="section"
      className={cn(sectionVariants({ spacing, tone }), className)}
      {...props}
    >
      {container ? <Container>{children}</Container> : children}
    </section>
  );
}
