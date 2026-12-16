import type { ComponentProps } from "react";

import { cn } from "@/lib/utils";

import { formControlBase } from "./form-control";

export function Input({ className, type = "text", ...props }: ComponentProps<"input">) {
  return (
    <input
      type={type}
      data-slot="input"
      className={cn(formControlBase, "h-12", className)}
      {...props}
    />
  );
}
