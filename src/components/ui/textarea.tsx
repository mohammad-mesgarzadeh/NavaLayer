import type { ComponentProps } from "react";

import { cn } from "@/lib/utils";

import { formControlBase } from "./form-control";

export function Textarea({ className, ...props }: ComponentProps<"textarea">) {
  return (
    <textarea
      data-slot="textarea"
      className={cn(formControlBase, "min-h-36 resize-y py-3", className)}
      {...props}
    />
  );
}
