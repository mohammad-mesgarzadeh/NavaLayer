import { Reveal } from "@/components/shared/reveal";
import type { Service } from "@/data/services";
import { cn } from "@/lib/utils";

import { ServiceCard } from "./service-card";

interface ServicesGridProps {
  services: readonly Service[];
  variant?: "compact" | "detailed" | "editorial";
  className?: string;
}

export function ServicesGrid({ services, variant = "compact", className }: ServicesGridProps) {
  if (variant === "editorial") {
    return (
      <Reveal className={className}>
        <div className="border-t border-border">
          {services.map((service) => (
            <ServiceCard key={service.id} service={service} variant="editorial" />
          ))}
        </div>
      </Reveal>
    );
  }

  return (
    <div className={cn("grid gap-5 sm:grid-cols-2 lg:grid-cols-6", className)}>
      {services.map((service, index) => {
        const isWide = services.length === 5 && index >= 3;

        return (
          <Reveal
            key={service.id}
            delay={(index % 3) * 0.06}
            className={cn("h-full", isWide ? "lg:col-span-3" : "lg:col-span-2")}
          >
            <ServiceCard service={service} variant={variant} />
          </Reveal>
        );
      })}
    </div>
  );
}
