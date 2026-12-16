import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

import { Button, type ButtonProps } from "./button";

type IconButtonProps = Omit<ButtonProps, "size" | "children"> & {
  "aria-label": string;
  children: ReactNode;
};

/** Square/circular icon-only button. An accessible label is required by type. */
export function IconButton({ className, variant = "ghost", ...props }: IconButtonProps) {
  return (
    <Button
      data-slot="icon-button"
      size="icon"
      variant={variant}
      className={cn("rounded-full", className)}
      {...props}
    />
  );
}
