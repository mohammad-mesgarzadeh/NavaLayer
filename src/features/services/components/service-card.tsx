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
  variant?: "compact" | "detailed";
  className?: string;
}

export async function ServiceCard({ service, variant = "compact", className }: ServiceCardProps) {
  const t = await getTranslations("Services");
  const Icon = serviceIcons[service.id];
  const deliverables =
    variant === "detailed" ? (t.raw(`items.${service.id}.deliverables`) as string[]) : [];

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
