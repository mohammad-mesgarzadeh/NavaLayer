import { cva, type VariantProps } from "class-variance-authority";
import type { ComponentProps } from "react";

import { cn } from "@/lib/utils";

export const badgeVariants = cva(
  "type-caption inline-flex items-center gap-1.5 rounded-full border px-3 py-1 leading-none",
  {
    variants: {
      variant: {
        default: "border-border-strong bg-background/60 text-foreground",
        accent: "border-accent/30 bg-accent/10 text-accent",
        secondary: "border-accent-secondary/30 bg-accent-secondary/10 text-accent-secondary",
        outline: "border-border-strong text-muted",
        muted: "border-border bg-surface/85 text-muted",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  },
);

export interface BadgeProps extends ComponentProps<"span">, VariantProps<typeof badgeVariants> {}

export function Badge({ className, variant, ...props }: BadgeProps) {
  return (
    <span data-slot="badge" className={cn(badgeVariants({ variant }), className)} {...props} />
  );
}
