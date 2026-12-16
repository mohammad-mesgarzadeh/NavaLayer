import type { ReactNode } from "react";

import { Container } from "@/components/ui/container";
import { cn } from "@/lib/utils";

interface PageHeaderProps {
  eyebrow: string;
  title: string;
  description?: string;
  children?: ReactNode;
  className?: string;
}

/** Editorial page header shared by inner pages (work, services, about, contact). */
export function PageHeader({ eyebrow, title, description, children, className }: PageHeaderProps) {
  return (
    <section className={cn("relative overflow-hidden border-b border-border", className)}>
      <div
        aria-hidden="true"
        className="bg-editorial-grid pointer-events-none absolute inset-0 [mask-image:linear-gradient(to_bottom,black,transparent)] opacity-55"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute end-[-8%] -top-24 size-80 rounded-full bg-accent-secondary/10 blur-3xl"
      />
      <Container className="relative pt-14 pb-12 sm:pt-20 sm:pb-16">
        <p className="type-eyebrow text-accent">
          <span aria-hidden="true" className="h-px w-6 bg-accent/70" />
          {eyebrow}
        </p>
        <h1 className="type-h1 mt-5 max-w-4xl text-foreground">{title}</h1>
        {description ? <p className="type-lead mt-5 max-w-2xl text-muted">{description}</p> : null}
        {children ? <div className="mt-8">{children}</div> : null}
      </Container>
    </section>
  );
}
