import {
  ArrowRight,
  Boxes,
  Check,
  CodeXml,
  LayoutTemplate,
  Palette,
  Server,
  type LucideIcon,
} from "lucide-react";
import { getTranslations } from "next-intl/server";

import type { Service, ServiceId } from "@/data/services";
import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/utils";

const serviceIcons: Record<ServiceId, LucideIcon> = {
  "web-design": LayoutTemplate,
  "ui-ux-design": Palette,
  "frontend-development": CodeXml,
  "backend-development": Server,
  "software-engineering": Boxes,
};

interface ServiceCardProps {
  service: Service;
  variant?: "compact" | "detailed" | "editorial";
  className?: string;
}

export async function ServiceCard({ service, variant = "compact", className }: ServiceCardProps) {
  const t = await getTranslations("Services");
  const Icon = serviceIcons[service.id];
  const deliverables =
    variant === "detailed" ? (t.raw(`items.${service.id}.deliverables`) as string[]) : [];

  if (variant === "editorial") {
    return (
      <article className={cn("group relative border-b border-border", className)}>
        <div className="grid gap-4 py-7 transition-colors duration-300 sm:grid-cols-[auto_1fr] sm:items-center sm:gap-x-6 lg:grid-cols-12 lg:gap-x-8 lg:py-9">
          <div className="flex items-center gap-4 lg:col-span-3">
            <span
              aria-hidden="true"
              className="type-caption text-muted/55 tabular-nums transition-colors duration-300 group-hover:text-accent"
            >
              {service.index}
            </span>
            <span className="grid size-10 shrink-0 place-items-center rounded-full border border-border-strong bg-surface/60 text-accent transition-[border-color,background-color,transform] duration-300 ease-editorial group-hover:-rotate-6 group-hover:border-accent/60 group-hover:bg-accent/10">
              <Icon aria-hidden="true" className="size-4" />
            </span>
          </div>

          <h3 className="type-h3 text-foreground transition-transform duration-300 ease-editorial lg:col-span-4 lg:group-hover:translate-x-1 rtl:lg:group-hover:-translate-x-1">
            {t(`items.${service.id}.title`)}
          </h3>

          <p className="type-body max-w-2xl text-muted sm:col-start-2 lg:col-span-5 lg:col-start-8">
            {t(`items.${service.id}.description`)}
          </p>
        </div>

        <span
          aria-hidden="true"
          className="absolute start-0 bottom-0 h-px w-0 bg-accent transition-[width] duration-500 ease-editorial group-hover:w-full"
        />
      </article>
    );
  }

  return (
    <article
      className={cn(
        "group relative flex h-full flex-col gap-6 rounded-card border border-border bg-surface/55 p-6 transition-[border-color,background-color,translate] duration-300 ease-editorial hover:-translate-y-1 hover:border-border-strong hover:bg-surface sm:p-7",
        className,
      )}
    >
      <div className="flex items-start justify-between gap-4">
        <span className="grid size-12 place-items-center rounded-2xl border border-accent/25 bg-accent/10 text-accent transition-transform duration-300 ease-editorial group-hover:-translate-y-0.5">
          <Icon aria-hidden="true" className="size-5" />
        </span>
        <span aria-hidden="true" className="type-caption text-muted">
          {service.index}
        </span>
      </div>

      <div className="flex flex-col gap-3">
        <h3 className="type-h3 text-foreground">{t(`items.${service.id}.title`)}</h3>
        <p className="type-body text-muted">{t(`items.${service.id}.description`)}</p>
      </div>

      {variant === "detailed" ? (
        <div className="mt-auto flex flex-col gap-5 border-t border-border pt-5">
          <div className="flex flex-col gap-3">
            <h4 className="type-caption text-muted">{t("detail.includesTitle")}</h4>
            <ul className="flex flex-col gap-2.5">
              {deliverables.map((item) => (
                <li key={item} className="type-small flex items-start gap-2.5 text-foreground/85">
                  <Check aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-accent" />
                  {item}
                </li>
              ))}
            </ul>
          </div>

          <Link
            href="/contact"
            className="type-small inline-flex items-center gap-2 font-medium text-accent transition-colors duration-200 hover:text-foreground"
          >
            {t("detail.cta")}
            <ArrowRight
              aria-hidden="true"
              className="size-4 transition-transform duration-300 ease-editorial group-hover:translate-x-0.5 rtl:rotate-180 rtl:group-hover:-translate-x-0.5"
            />
          </Link>
        </div>
      ) : null}
    </article>
  );
}
