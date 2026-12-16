import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

export interface FieldProps {
  id: string;
  label: string;
  error?: string;
  hint?: string;
  required?: boolean;
  className?: string;
  children: ReactNode;
}

/**
 * Accessible form field wrapper. Renders a label, optional hint, and error
 * message. Control ids should follow the pattern `${id}` with error/hint ids
 * `${id}-error` and `${id}-hint`.
 */
export function Field({ id, label, error, hint, required, className, children }: FieldProps) {
  return (
    <div className={cn("flex flex-col gap-2", className)}>
      <label htmlFor={id} className="type-small font-medium text-foreground">
        {label}
        {required ? (
          <span aria-hidden="true" className="text-accent">
            {" "}
            *
          </span>
        ) : null}
      </label>
      {children}
      {hint ? (
        <p id={`${id}-hint`} className="type-small text-muted">
          {hint}
        </p>
      ) : null}
      {error ? (
        <p id={`${id}-error`} role="alert" className="type-small text-danger">
          {error}
        </p>
      ) : null}
    </div>
  );
}
