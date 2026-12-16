import type { MouseEventHandler } from "react";

import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/utils";

interface LogoProps {
  className?: string;
  label?: string;
  onClick?: MouseEventHandler<HTMLAnchorElement>;
}

export function Logo({ className, label = "NavaLayer — home", onClick }: LogoProps) {
  return (
    <Link
      href="/"
      aria-label={label}
      onClick={onClick}
      className={cn(
        "group inline-flex items-center gap-2.5 rounded-full focus-visible:outline-offset-4",
        className,
      )}
    >
      <span
        aria-hidden="true"
        className="relative grid size-9 place-items-center overflow-hidden rounded-xl border border-border-strong bg-surface transition-[border-color,background-color] duration-300 group-hover:border-accent/50 group-hover:bg-surface-raised"
      >
        <svg viewBox="0 0 24 24" className="size-5" fill="none" aria-hidden="true">
          <path
            d="M5 16.5 12 5l7 11.5"
            stroke="var(--color-accent)"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="transition-transform duration-500 ease-editorial group-hover:-translate-y-0.5"
          />
          <path
            d="M8 19.5 15 8l4 6.6"
            stroke="var(--color-accent-secondary)"
            strokeWidth="1.6"
            strokeLinecap="round"
            strokeLinejoin="round"
            opacity="0.9"
            className="transition-transform duration-500 ease-editorial group-hover:translate-x-0.5 group-hover:translate-y-0.5"
          />
        </svg>
      </span>
      <span className="font-display text-[1.0625rem] font-semibold tracking-[-0.025em] text-foreground">
        NavaLayer
        <span aria-hidden="true" className="text-accent">
          .
        </span>
      </span>
    </Link>
  );
}
