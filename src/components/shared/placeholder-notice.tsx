import { Info } from "lucide-react";
import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

interface PlaceholderNoticeProps {
  children: ReactNode;
  className?: string;
}

/** Visible marker for placeholder content that must be replaced before launch. */
export function PlaceholderNotice({ children, className }: PlaceholderNoticeProps) {
  return (
    <p
      role="note"
      className={cn(
        "type-small flex items-start gap-3 rounded-2xl border border-dashed border-border-strong bg-surface/50 px-4 py-3 text-muted",
        className,
      )}
    >
      <Info aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-accent-secondary" />
      <span>{children}</span>
    </p>
  );
}
