import { ArrowUpRight, Check } from "lucide-react";

import { Reveal } from "@/components/shared/reveal";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { SectionHeading } from "@/components/ui/section-heading";
import { serviceIcons } from "@/features/services/lib/service-icons";
import type {
  ServiceContentItem,
  ServicesDetailsContent,
} from "@/features/services/lib/services-content";
import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/utils";

interface ServicesDetailsProps {
  content: ServicesDetailsContent;
  services: readonly ServiceContentItem[];
}

interface ServiceDetailChapterProps {
  content: ServicesDetailsContent;
  service: ServiceContentItem;
  position: number;
}

function ListBlock({
  title,
  items,
  bulletClassName,
}: {
  title: string;
  items: readonly string[];
  bulletClassName: string;
}) {
  return (
    <div>
      <h4 className="type-caption text-muted/70">{title}</h4>
      <ul className="mt-4 flex flex-col gap-3">
        {items.map((item) => (
          <li key={item} className="type-small flex items-start gap-3 text-foreground/85">
            <span
              aria-hidden="true"
              className={cn("mt-2 size-1.5 shrink-0 rounded-full", bulletClassName)}
            />
            <span>{item}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

function ServiceDetailChapter({ content, service, position }: ServiceDetailChapterProps) {
  const Icon = serviceIcons[service.id];
  const headingId = `service-${service.id}-title`;
  const alternate = position % 2 === 1;
  const hasProblems = Boolean(service.problems?.length);
  const hasScope = Boolean(service.scope?.length);
  const hasDeliverables = Boolean(service.deliverables?.length);
  const hasTechnologies = Boolean(service.technologies?.length);

  return (
    <section
      id={`service-${service.id}`}
      aria-labelledby={headingId}
      className={cn(
        "relative scroll-mt-24 border-t border-border py-16 sm:py-20 lg:py-24",
        alternate && "bg-surface/20",
      )}
    >
      <Container>
        <Reveal>
          <div className="grid gap-x-8 gap-y-10 lg:grid-cols-12 lg:gap-x-10">
            <div className={cn("lg:col-span-4", alternate && "lg:order-2")}>
              <div className="flex items-center justify-between gap-4">
                <span className="type-caption text-muted/50 tabular-nums" dir="ltr">
                  {service.index}
                </span>
                <span
                  className={cn(
                    "grid size-11 shrink-0 place-items-center rounded-full border border-border-strong bg-background/50 transition-transform duration-300 ease-editorial",
                    alternate ? "text-accent-secondary" : "text-accent",
                  )}
                >
                  <Icon aria-hidden="true" className="size-4" />
                </span>
              </div>

              <h3 id={headingId} className="type-h2 mt-7 text-foreground">
                {service.title}
              </h3>
              <p className="type-body mt-4 max-w-md text-muted">{service.description}</p>

              <div className="mt-8">
                <Button
                  asChild
                  variant={alternate ? "secondary" : "primary"}
                  size="md"
                  className="w-full sm:w-auto"
                >
                  <Link href="/contact">
                    {content.ctaLabel}
                    <ArrowUpRight
                      aria-hidden="true"
                      className="transition-transform duration-300 ease-editorial group-hover:translate-x-0.5 group-hover:-translate-y-0.5 rtl:-scale-x-100 rtl:group-hover:-translate-x-0.5"
                    />
                  </Link>
                </Button>
              </div>
            </div>

            <div className={cn("flex flex-col gap-8 lg:col-span-8", alternate && "lg:order-1")}>
              {hasProblems || hasScope ? (
                <div className="grid gap-8 border-t border-border-strong/70 pt-6 sm:grid-cols-2 sm:gap-10">
                  {service.problems?.length ? (
                    <ListBlock
                      title={content.problemsTitle}
                      items={service.problems}
                      bulletClassName="bg-accent-secondary"
                    />
                  ) : null}
                  {service.scope?.length ? (
                    <ListBlock
                      title={content.scopeTitle}
                      items={service.scope}
                      bulletClassName="bg-accent"
                    />
                  ) : null}
                </div>
              ) : null}

              {hasDeliverables ? (
                <div className="border-t border-border pt-6">
                  <h4 className="type-caption text-muted/70">{content.deliverablesTitle}</h4>
                  <ul className="mt-4 grid gap-3 sm:grid-cols-3">
                    {service.deliverables?.map((item) => (
                      <li
                        key={item}
                        className="type-small flex items-start gap-2.5 text-foreground/85"
                      >
                        <Check aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-accent" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              ) : null}

              {hasTechnologies ? (
                <div className="border-t border-border pt-6">
                  <h4 className="type-caption text-muted/70">{content.technologiesTitle}</h4>
                  <ul className="mt-4 flex flex-wrap gap-2">
                    {service.technologies?.map((technology) => (
                      <li key={technology}>
                        <Badge
                          variant="outline"
                          dir="auto"
                          className="tracking-normal text-foreground/80 normal-case"
                        >
                          {technology}
                        </Badge>
                      </li>
                    ))}
                  </ul>
                </div>
              ) : null}
            </div>
          </div>
        </Reveal>
      </Container>
    </section>
  );
}

export function ServicesDetails({ content, services }: ServicesDetailsProps) {
  return (
    <div id="services-details" className="relative">
      <Container className="pt-20 sm:pt-28 lg:pt-32">
        <SectionHeading
          id="services-details-title"
          index={content.meta.index}
          eyebrow={content.meta.eyebrow}
          title={content.meta.title}
          description={content.meta.description}
          className="max-w-3xl"
        />
      </Container>

      <div className="mt-12 sm:mt-16">
        {services.map((service, position) => (
          <ServiceDetailChapter
            key={service.id}
            content={content}
            service={service}
            position={position}
          />
        ))}
      </div>
    </div>
  );
}
